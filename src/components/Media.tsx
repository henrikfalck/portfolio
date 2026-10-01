import Image from "next/image";
import { readFileSync } from "node:fs";
import { imageSize } from "image-size";
import { mediaPath, mediaUrl } from "@/lib/projects";
import styles from "./Media.module.css";

const VIDEO = /\.(mp4|webm|mov)$/i;
const UNOPTIMIZED = /\.(gif|svg)$/i;

type MediaProps = {
  slug: string;
  /** Filnavn i prosjektmappen */
  src: string;
  alt?: string;
  /** Fyll forelderen (object-fit: cover) i stedet for naturlig størrelse */
  fill?: boolean;
  sizes?: string;
  className?: string;
  /** Last med en gang og høy prioritet – bruk på LCP-bildet øverst på siden */
  priority?: boolean;
};

/** Bilde, GIF eller video fra en prosjektmappe */
export function Media({ slug, src, alt = "", fill, sizes, className, priority }: MediaProps) {
  const url = mediaUrl(slug, src);
  const classes = [fill ? styles.fill : styles.natural, className].filter(Boolean).join(" ");

  if (VIDEO.test(src)) {
    return (
      <video
        className={classes}
        src={url}
        autoPlay
        muted
        loop
        playsInline
        aria-label={alt || undefined}
      />
    );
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

  const { width, height } = imageSize(readFileSync(mediaPath(slug, src)));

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
