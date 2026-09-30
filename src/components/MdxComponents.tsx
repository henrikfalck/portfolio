import type { MDXComponents } from "next-mdx-remote-client/rsc";
import type { ReactNode } from "react";
import { Media } from "./Media";
import styles from "./MdxComponents.module.css";

/**
 * Case-galleriet. Alt utenfor <Row> går i full bredde.
 * <Row> legger innholdet i to kolonner (ett element = halv bredde).
 */
export function Row({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}

type FigureProps = {
  slug: string;
  src: string;
  alt?: string;
  caption?: string;
};

function Figure({ slug, src, alt, caption }: FigureProps) {
  return (
    <figure className={styles.figure}>
      <Media slug={slug} src={src} alt={alt} />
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
    img: ({ src, alt, title }) =>
      typeof src === "string" ? (
        <Figure slug={slug} src={src} alt={alt} caption={title ?? undefined} />
      ) : null,
    // <Media src="film.mp4" caption="…" /> for mer kontroll
    Media: (props: Omit<FigureProps, "slug">) => <Figure slug={slug} {...props} />,
  };
}
