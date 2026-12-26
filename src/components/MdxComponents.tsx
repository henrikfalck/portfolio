import type { MDXComponents } from "next-mdx-remote-client/rsc";
import { columnSizes } from "@/lib/layout";
import { Media, VIDEO, mediaSize } from "./Media";
import styles from "./MdxComponents.module.css";

type FigureProps = {
  slug: string;
  src: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
};

/** Liggende formater får hele bredden, stående og kvadratiske halv bredde */
function isLandscape(props: FigureProps) {
  // Videoer kan ikke måles – uten width/height går de i full bredde
  if (VIDEO.test(props.src) && !(props.width && props.height)) return true;
  const { width, height } = mediaSize(props);
  return width > height;
}

function Figure({ slug, caption, ...media }: FigureProps) {
  const landscape = isLandscape({ slug, ...media });

  return (
    <figure className={landscape ? styles.wide : styles.figure} data-reveal>
      <Media
        slug={slug}
        {...media}
        sizes={landscape ? columnSizes([1, 1], [1, 1], [1, 1]) : columnSizes([1, 1], [1, 2], [1, 2])}
      />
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
    // ![alt-tekst](fil.jpg "Bildetekst")
    img: ({ src, alt, title }) =>
      typeof src === "string" ? (
        <Figure slug={slug} src={src} alt={alt} caption={title ?? undefined} />
      ) : null,
    // <Media src="film.mp4" width={1080} height={1350} caption="…" /> for mer kontroll
    Media: (props: Omit<FigureProps, "slug">) => <Figure slug={slug} {...props} />,
  };
}
