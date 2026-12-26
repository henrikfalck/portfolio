import Image from "next/image";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { imageSize } from "image-size";
import { columnSizes } from "@/lib/layout";
import { mediaPath, mediaUrl } from "@/lib/projects";
import { Video } from "./Video";
import styles from "./Media.module.css";

export const VIDEO = /\.(mp4|webm|mov)$/i;
const UNOPTIMIZED = /\.(gif|svg)$/i;
const ANIMATED = /\.(gif|mp4|webm|mov)$/i;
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

/**
 * Bilde, GIF eller video fra en prosjektmappe.
 * Har en video eller GIF et reservebilde (<navn>.poster.jpg), vises det når animasjoner er skrudd av.
 * Uten reservebilde pauses videoen, mens GIF-er spiller videre.
 */
export function Media(props: MediaProps) {
  const { slug, src, alt = "", fill, sizes, className, priority } = props;
  const remote = REMOTE.test(src);
  const url = remote ? src : mediaUrl(slug, src);
  const classes = [fill ? styles.fill : styles.natural, className].filter(Boolean).join(" ");
  const backup = ANIMATED.test(src) ? backupFile(slug, url) : undefined;
  const animatedClasses = backup ? `${classes} ${styles.animated}` : classes;

  const image = (file: string, fileUrl: string, imageClasses: string, eager?: boolean) => (
    <Image
      className={imageClasses}
      src={fileUrl}
      alt={alt}
      {...(fill ? { fill: true } : mediaSize({ ...props, src: file }))}
      sizes={sizes ?? (fill ? undefined : columnSizes([1, 1], [1, 1], [1, 1]))}
      unoptimized={UNOPTIMIZED.test(file)}
      {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
    />
  );

  const media = VIDEO.test(src) ? (
    // Videoene er dekorative – overskriften ved siden av beskriver prosjektet
    <Video className={animatedClasses} src={url} poster={backup && mediaUrl(slug, backup)} preload={backup ? "none" : "metadata"} />
  ) : (
    image(src, url, animatedClasses, priority)
  );

  if (!backup) return media;
  return (
    <>
      {media}
      {image(backup, mediaUrl(slug, backup), `${classes} ${styles.backup}`)}
    </>
  );
}

/**
 * Stillbilde for en video eller GIF: plakat før videoen starter, og erstatning når animasjoner er av.
 * Legg <navn>.poster.jpg i prosjektmappen – gjelder også filer på Vercel Blob.
 */
function backupFile(slug: string, url: string) {
  const file = `${path.basename(new URL(url, "http://local").pathname).replace(ANIMATED, "")}.poster.jpg`;
  return existsSync(mediaPath(slug, file)) ? file : undefined;
}

/** Sideforholdet til et bilde, eller til reservebildet hvis det er en video. Ukjent for video uten reservebilde */
export function mediaRatio({ slug, src, width, height }: Pick<MediaProps, "slug" | "src" | "width" | "height">) {
  const backup = ANIMATED.test(src) && backupFile(slug, REMOTE.test(src) ? src : mediaUrl(slug, src));
  const file = backup || (VIDEO.test(src) ? undefined : src);
  if (!file) return undefined;
  const size = mediaSize({ slug, src: file, width, height });
  return `${size.width} / ${size.height}`;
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
