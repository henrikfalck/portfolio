"use client";

import { useEffect, useRef } from "react";
import { useMotionPaused } from "./MotionProvider";
import {
  type DitherAlgorithm,
  type DitherSettings,
  FIGMA_DITHER,
  ditherFragmentShader,
  ditherVertexShader,
  getDitherTile,
} from "@/lib/dither";

const MODEL_URL = "/models/h-monogram.obj";
export const START_ANGLE = -0.15;

export type RotatingMonogramProps = {
  className?: string;
  /** Sekunder per hele omdreining. Standard matcher tempoet i H_2.mp4. */
  secondsPerTurn?: number;
  /** Stopper rotasjonen (vinkelen beholdes). */
  paused?: boolean;
  /** Overstyrer vinkelen (radianer) – nyttig for testing og stillbilder. */
  angle?: number;
  /** Hvor bratt flatene mørkner når de vender seg bort fra kamera. */
  falloff?: number;
  /** Lysstyrke på flater som vender mot kamera (over 1 = brenner ut til hvitt). */
  exposure?: number;
  /** Mørkeste tone, som andel av fargen (0–1). */
  shadow?: number;
  /** Lyseste farge – bør matche bakgrunnen så forsiden «forsvinner». */
  color?: string;
  /**
   * Dither-effekt oppå 3D-bildet (Figma «Rectangle 55»). Standard er
   * Figma-verdiene; delvise innstillinger flettes inn, `false` skrur av.
   */
  dither?: Partial<DitherSettings> | false;
  /** Kalles med gjeldende vinkel hver frame (for testsiden). */
  onAngleChange?: (angle: number) => void;
};

/**
 * H-en fra HFM-monogrammet i 3D, roterende rundt Y-aksen.
 * three.js lastes først i nettleseren, og animasjonen pauses når
 * elementet er utenfor skjermen. Står stille når animasjoner er skrudd av
 * (prefers-reduced-motion eller «Stopp animasjoner», se MotionProvider).
 */
export function RotatingMonogram({
  className,
  secondsPerTurn = 16.67,
  paused = false,
  angle,
  falloff = 4,
  exposure = 1.15,
  shadow = 0.3,
  color = "#fafaf8",
  dither,
  onAngleChange,
}: RotatingMonogramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Props leses via ref i animasjonsløkka, så scenen ikke bygges på nytt.
  const ditherSettings = dither === false ? null : { ...FIGMA_DITHER, ...dither };
  const motionPaused = useMotionPaused();
  const current = { secondsPerTurn, paused: paused || motionPaused, angle, falloff, exposure, shadow, color, dither: ditherSettings, onAngleChange };
  const props = useRef(current);
  useEffect(() => {
    props.current = current;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      const { OBJLoader } = await import("three/examples/jsm/loaders/OBJLoader.js");
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);
      container.appendChild(renderer.domElement);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(30, 1, 1, 200);

      // Lyset følger kamera: flater som vender mot deg brenner ut til
      // bakgrunnsfargen, og mørkner bratt mot grått – som i H_2.mp4.
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color() },
          uFalloff: { value: 4 },
          uExposure: { value: 1 },
          uShadow: { value: 0.3 },
        },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          uniform float uFalloff;
          uniform float uExposure;
          uniform float uShadow;
          varying vec3 vNormal;
          void main() {
            vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
            float facing = max(dot(n, normalize(vec3(0.12, 0.05, 1.0))), 0.0);
            float light = clamp(pow(facing, uFalloff) * uExposure, 0.0, 1.0);
            gl_FragColor = vec4(uColor * mix(uShadow, 1.0, light), 1.0);
          }
        `,
      });
      // Dither: scenen tegnes til en tekstur, og et fullskjermpass ditherer den.
      const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
      const ditherScene = new THREE.Scene();
      const ditherCamera = new THREE.Camera();
      const ditherMaterial = new THREE.ShaderMaterial({
        uniforms: {
          uInput: { value: target.texture },
          uTile: { value: null as InstanceType<typeof THREE.DataTexture> | null },
          uResolution: { value: new THREE.Vector2() },
          uPixelSize: { value: 1 },
          uTileSize: { value: 1 },
          uLevels: { value: 2 },
          uBright: { value: 0 },
          uContrast: { value: 1 },
          uMono: { value: true },
          uMonoColor: { value: new THREE.Vector3(1, 1, 1) },
        },
        vertexShader: ditherVertexShader,
        fragmentShader: ditherFragmentShader,
        blending: THREE.NoBlending,
        depthTest: false,
        depthWrite: false,
      });
      ditherScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), ditherMaterial));

      const tiles = new Map<DitherAlgorithm, InstanceType<typeof THREE.DataTexture>>();
      const tileFor = (algorithm: DitherAlgorithm) => {
        let texture = tiles.get(algorithm);
        if (!texture) {
          const tile = getDitherTile(algorithm);
          texture = new THREE.DataTexture(tile.data, tile.size, tile.size, THREE.RedFormat, THREE.FloatType);
          texture.magFilter = texture.minFilter = THREE.NearestFilter;
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
          texture.needsUpdate = true;
          tiles.set(algorithm, texture);
        }
        return texture;
      };

      const pivot = new THREE.Group();
      scene.add(pivot);

      const obj = await new OBJLoader().loadAsync(MODEL_URL);
      if (disposed) {
        renderer.dispose();
        return;
      }
      obj.traverse((child) => {
        if (child instanceof THREE.Mesh) child.material = material;
      });
      pivot.add(obj);

      // Tilpass kameraavstand så H-en (inkl. rotasjon) alltid får plass.
      const size = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3());
      const radius = Math.hypot(size.x, size.z) / 2;
      const fit = (aspect: number) => {
        const vFov = THREE.MathUtils.degToRad(camera.fov);
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
        const distY = size.y / 2 / Math.tan(vFov / 2);
        const distX = radius / Math.tan(hFov / 2);
        camera.position.z = Math.max(distX, distY) * 1.08 + radius;
      };

      const render = () => {
        const p = props.current;
        material.uniforms.uFalloff.value = p.falloff;
        material.uniforms.uExposure.value = p.exposure;
        material.uniforms.uShadow.value = p.shadow;
        // Uten fargekonvertering, så fargen blir nøyaktig lik CSS-bakgrunnen.
        material.uniforms.uColor.value.set(p.color).convertLinearToSRGB();

        const d = p.dither;
        renderer.domElement.style.mixBlendMode = d ? "multiply" : "";
        if (!d) {
          renderer.setRenderTarget(null);
          renderer.render(scene, camera);
          return;
        }
        const u = ditherMaterial.uniforms;
        const tile = tileFor(d.algorithm);
        u.uTile.value = tile;
        u.uTileSize.value = tile.image.width;
        u.uResolution.value.set(target.width, target.height);
        u.uPixelSize.value = Math.max(1, Math.round(d.pixelSize * renderer.getPixelRatio()));
        u.uLevels.value = d.levels;
        u.uBright.value = (d.brightness - 100) / 200;
        u.uContrast.value = d.contrast;
        u.uMono.value = d.mono;
        u.uMonoColor.value.set(d.monoColor.r, d.monoColor.g, d.monoColor.b);

        renderer.setRenderTarget(target);
        renderer.clear();
        renderer.render(scene, camera);
        renderer.setRenderTarget(null);
        renderer.render(ditherScene, ditherCamera);
      };

      const resize = () => {
        const { width, height } = container.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        const buffer = renderer.getDrawingBufferSize(new THREE.Vector2());
        target.setSize(buffer.x, buffer.y);
        camera.aspect = width / height;
        fit(camera.aspect);
        camera.updateProjectionMatrix();
        render();
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(container);

      let visible = true;
      const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
      });
      intersectionObserver.observe(container);

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
      // Start i vinkelen videoen åpner med (rett forfra ved t≈0,4 s).
      // Med redusert bevegelse står H-en stille i en vinkel som viser formen.
      pivot.rotation.y = reducedMotion.matches ? 0.6 : START_ANGLE;
      let frame = 0;
      let last = performance.now();

      const tick = (now: number) => {
        frame = requestAnimationFrame(tick);
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        if (!visible) return;
        const p = props.current;
        if (p.angle !== undefined) {
          pivot.rotation.y = p.angle;
        } else if (!p.paused) {
          pivot.rotation.y += ((Math.PI * 2) / p.secondsPerTurn) * dt;
        }
        p.onAngleChange?.(pivot.rotation.y);
        render();
      };

      resize();
      frame = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(frame);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        obj.traverse((child) => {
          if (child instanceof THREE.Mesh) child.geometry.dispose();
        });
        material.dispose();
        target.dispose();
        ditherMaterial.dispose();
        tiles.forEach((texture) => texture.dispose());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return <div ref={containerRef} className={className} aria-hidden />;
}
