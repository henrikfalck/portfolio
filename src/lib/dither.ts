/*
 * Ordnet dithering, portert fra Figma-effekten «Dither» (Dither-source/main.ts)
 * fra WebGPU-compute til ett WebGL-fragmentpass, så den kjører i alle nettlesere.
 * Ordnede stiler behandler hver blokk uavhengig, så resultatet er det samme:
 * 1. sample kilden i midten av hver pixelSize-blokk (load)
 * 2. juster lysstyrke/kontrast og kvantiser mot en terskelflis (ordered)
 * 3. tegn blokken i full størrelse (present)
 */

export type DitherAlgorithm =
  | "Bayer 2x2"
  | "Bayer 4x4"
  | "Bayer 8x8"
  | "Bayer 16x16"
  | "Blue Noise"
  | "Threshold";

export const DITHER_ALGORITHMS: DitherAlgorithm[] = [
  "Bayer 2x2",
  "Bayer 4x4",
  "Bayer 8x8",
  "Bayer 16x16",
  "Blue Noise",
  "Threshold",
];

export type DitherSettings = {
  algorithm: DitherAlgorithm;
  /** Blokkstørrelse i CSS-piksler. */
  pixelSize: number;
  /** Antall toner per kanal (2 = svart/hvitt). */
  levels: number;
  /** 0–200 %, 100 = uendret. */
  brightness: number;
  contrast: number;
  /** Dither på luminans i stedet for per fargekanal. */
  mono: boolean;
  /** Farge for mono-modus (0–1). */
  monoColor: { r: number; g: number; b: number };
};

/** Verdiene fra Figma-elementet «Rectangle 55». */
export const FIGMA_DITHER: DitherSettings = {
  algorithm: "Bayer 16x16",
  pixelSize: 3,
  levels: 2,
  brightness: 100,
  contrast: 1.08,
  mono: true,
  monoColor: { r: 1, g: 1, b: 1 },
};

// ---------------------------------------------------------------------------
// Terskelfliser – samme generering som i Figma-effekten.
// ---------------------------------------------------------------------------

type Tile = { data: Float32Array; size: number };

function bayerMatrix(N: number): number[][] {
  if (N === 1) return [[0]];
  const small = bayerMatrix(N / 2);
  const m = N / 2;
  const out: number[][] = [];
  for (let y = 0; y < N; y++) {
    out[y] = new Array(N);
    for (let x = 0; x < N; x++) {
      const v = small[y % m][x % m] * 4;
      const qx = Math.floor(x / m);
      const qy = Math.floor(y / m);
      const qoff = qy === 0 && qx === 0 ? 0 : qy === 0 && qx === 1 ? 2 : qy === 1 && qx === 0 ? 3 : 1;
      out[y][x] = v + qoff;
    }
  }
  return out;
}

function flattenBayer(N: number): Tile {
  const m = bayerMatrix(N);
  const data = new Float32Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) data[y * N + x] = (m[y][x] + 0.5) / (N * N);
  }
  return { data, size: N };
}

function rankOrderTile(buf: Float32Array, N: number): Tile {
  const idx = Array.from(buf.keys()).sort((a, b) => buf[a] - buf[b]);
  const out = new Float32Array(buf.length);
  idx.forEach((i, rank) => (out[i] = (rank + 0.5) / buf.length));
  return { data: out, size: N };
}

// Deterministisk PRNG, så blue noise-flisen er stabil.
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeBlueNoiseTile(N: number): Tile {
  const rnd = mulberry32(0x9e3779b9);
  const buf = new Float32Array(N * N).map(() => rnd());
  const tmp = new Float32Array(buf.length);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let s = 0;
        let c = 0;
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            s += buf[((y + dy + N) % N) * N + ((x + dx + N) % N)];
            c++;
          }
        }
        tmp[y * N + x] = s / c;
      }
    }
    for (let j = 0; j < buf.length; j++) buf[j] = buf[j] - 0.5 * tmp[j];
  }
  return rankOrderTile(buf, N);
}

export function getDitherTile(algorithm: DitherAlgorithm): Tile {
  switch (algorithm) {
    case "Bayer 2x2":
      return flattenBayer(2);
    case "Bayer 4x4":
      return flattenBayer(4);
    case "Bayer 8x8":
      return flattenBayer(8);
    case "Bayer 16x16":
      return flattenBayer(16);
    case "Blue Noise":
      return makeBlueNoiseTile(64);
    case "Threshold":
      return { data: new Float32Array([0.5]), size: 1 };
  }
}

// ---------------------------------------------------------------------------
// Shader
// ---------------------------------------------------------------------------

export const ditherVertexShader = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const ditherFragmentShader = /* glsl */ `
  uniform sampler2D uInput;
  uniform sampler2D uTile;
  uniform vec2 uResolution;
  uniform float uPixelSize;
  uniform float uTileSize;
  uniform float uLevels;
  uniform float uBright;
  uniform float uContrast;
  uniform bool uMono;
  uniform vec3 uMonoColor;

  float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

  float quantize(float c, float t) {
    float L = uLevels - 1.0;
    float off = (t - 0.5) / L;
    return clamp(floor((c + off) * L + 0.5) / L, 0.0, 1.0);
  }

  void main() {
    // Blokker telles fra øverste venstre hjørne, som i WebGPU-versjonen.
    vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
    vec2 block = floor(px / uPixelSize);

    // load: sample i midten av blokken og fjern premultiplisert alfa.
    vec2 center = clamp((block + 0.5) * uPixelSize / uResolution, 0.0, 1.0);
    vec4 s = texture2D(uInput, vec2(center.x, 1.0 - center.y));
    if (s.a <= 0.0) { gl_FragColor = vec4(0.0); return; }
    vec3 c = s.rgb / s.a;

    // ordered
    c = clamp((c - 0.5) * uContrast + 0.5 + uBright, 0.0, 1.0);
    vec2 t = mod(block, uTileSize);
    float th = texture2D(uTile, (t + 0.5) / uTileSize).r;
    vec3 q = uMono
      ? uMonoColor * quantize(luma(c), th)
      : vec3(quantize(c.r, th), quantize(c.g, th), quantize(c.b, th));

    // present (premultiplisert, som lerretet forventer)
    gl_FragColor = vec4(q * s.a, s.a);
  }
`;
