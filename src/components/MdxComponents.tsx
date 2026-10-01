import type { MDXComponents } from "next-mdx-remote-client/rsc";
import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import { Media } from "./Media";
import styles from "./MdxComponents.module.css";

/**
 * Case-galleriet. Alt utenfor <Row> går i full bredde.
 * <Row> legger innholdet i to kolonner (ett element = halv bredde).
 */
export function Row({ children }: { children: ReactNode }) {
  return (
    <div className={styles.row}>
      {Children.map(children, (child) =>
        isValidElement<{ sizes?: string }>(child) ? cloneElement(child, { sizes: HALF_WIDTH }) : child,
      )}
    </div>
  );
}

const HALF_WIDTH = "(max-width: 1023px) 100vw, 50vw";

type FigureProps = {
  slug: string;
  src: string;
  alt?: string;
  caption?: string;
  sizes?: string;
  width?: number;
  height?: number;
};

function Figure({ slug, caption, ...media }: FigureProps) {
  return (
    <figure className={styles.figure}>
      <Media slug={slug} {...media} />
      {caption && (
        <figcaption className={styles.caption}>
          <span aria-hidden>↳</span>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export function getMdxComponents(slug: string): MDXComponents {
  return {
    Row,
    // ![alt-tekst](fil.jpg "Bildetekst")
    img: ({ src, alt, title, sizes }) =>
      typeof src === "string" ? (
        <Figure slug={slug} src={src} alt={alt} caption={title ?? undefined} sizes={sizes} />
      ) : null,
    // <Media src="film.mp4" caption="…" /> for mer kontroll
    Media: (props: Omit<FigureProps, "slug">) => <Figure slug={slug} {...props} />,
  };
}
