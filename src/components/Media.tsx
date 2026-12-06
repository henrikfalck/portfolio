import Image from "next/image";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";
import { mediaPath, mediaUrl } from "@/lib/projects";
import { Video } from "./Video";
import styles from "./Media.module.css";

export const VIDEO = /\.(mp4|webm|mov)$/i;
const UNOPTIMIZED = /\.(gif|svg)$/i;
const REMOTE = /^https?:\/\//i;

type MediaProps = {
  slug: string;
  /** Filnavn i prosjektmappen, eller full URL (f.eks. Vercel Blob) */
  src: string;
  alt?: string;
  /** Fyll forelderen (object-fit: cover) i stedet for naturlig størrelse */
  fill?: boolean;
  sizes?: string;
  className?: string;
  /** Last med en gang og høy prioritet – bruk på LCP-bildet øverst på siden */
  priority?: boolean;
  /** Påkrevd for eksterne bilder som ikke bruker fill – lokale filer måles automatisk */
  width?: number;
  height?: number;
};

/** Bilde, GIF eller video fra en prosjektmappe */
export function Media(props: MediaProps) {
  const { slug, src, alt = "", fill, sizes, className, priority } = props;
  const remote = REMOTE.test(src);
  const url = remote ? src : mediaUrl(slug, src);
  const classes = [fill ? styles.fill : styles.natural, className].filter(Boolean).join(" ");

  if (VIDEO.test(src)) {
    // Videoene er dekorative – overskriften ved siden av beskriver prosjektet
    return <Video className={classes} src={url} poster={posterUrl(slug, url)} />;
  }

  const unoptimized = UNOPTIMIZED.test(src);
  const loading = priority ? { loading: "eager" as const, fetchPriority: "high" as const } : {};

  if (fill) {
    return (
      <Image
        className={classes}
        src={url}
        alt={alt}
        fill
        sizes={sizes}
        unoptimized={unoptimized}
        {...loading}
      />
    );
  }

  const { width, height } = mediaSize(props);

  return (
    <Image
      className={classes}
      src={url}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes ?? "(max-width: 1023px) 100vw, 1344px"}
      unoptimized={unoptimized}
      {...loading}
    />
  );
}

/**
 * Stillbilde som vises til videoen starter, f.eks. når strømsparing hindrer autoplay.
 * Legg <videonavn>.poster.jpg i prosjektmappen – gjelder også videoer på Vercel Blob.
 */
function posterUrl(slug: string, url: string) {
  const file = `${path.basename(new URL(url, "http://local").pathname).replace(VIDEO, "")}.poster.jpg`;
  return existsSync(mediaPath(slug, file)) ? mediaUrl(slug, file) : undefined;
}

/** Pikselmålene til et bilde: målt fra fila lokalt, ellers fra width/height */
export function mediaSize({ slug, src, width, height }: Pick<MediaProps, "slug" | "src" | "width" | "height">) {
  if (width && height) return { width, height };
  if (!REMOTE.test(src) && !VIDEO.test(src)) {
    const size = imageSize(readFileSync(mediaPath(slug, src)));
    return { width: size.width, height: size.height };
  }
  throw new Error(`${slug}: ${src} trenger width og height`);
}
