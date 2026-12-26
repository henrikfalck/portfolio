import type { CSSProperties } from "react";
import Link from "next/link";
import { Media, mediaRatio } from "./Media";
import { Categories, Tag } from "./Tag";
import { hasCase, type Project } from "@/lib/projects";
import styles from "./ProjectCard.module.css";

type ProjectCardProps = {
  project: Project;
  /** Kolonner kortet tar på desktop (av 8) og på MD (av 2), se ProjectGrid */
  span: number;
  tabletSpan: number;
  /** Bildets bredde per skjermstørrelse, se ProjectGrid */
  sizes: string;
  priority?: boolean;
  /** Viser «Nytt prosjekt»-tagg på kortet */
  isNew?: boolean;
};

export function ProjectCard({ project, span, tabletSpan, sizes, priority, isNew }: ProjectCardProps) {
  const titleId = `${project.slug}-title`;
  const descriptionId = `${project.slug}-description`;
  const content = (
    <>
      <div className={styles.media} style={{ aspectRatio: mediaRatio({ slug: project.slug, src: project.cover }) }}>
        <Media
          slug={project.slug}
          src={project.cover}
          alt={project.alt ?? ""}
          fill
          sizes={sizes}
          priority={priority}
        />
        {hasCase(project) && <Tag className={styles.openTag}>Se prosjekt</Tag>}
      </div>
      <div className={styles.meta}>
        <div className={styles.heading}>
          <h2 id={titleId} className={styles.title}>
            {project.client}
          </h2>{" "}
          <p id={descriptionId} className={styles.description}>
            <span aria-hidden="true">→</span> {project.description}
          </p>
        </div>
        <Categories items={project.categories} className={styles.categories} />
      </div>
      {project.wip && <span className={`${styles.badge} mono`}>WIP</span>}
      {isNew && !project.wip && <Tag className={styles.newTag}>Nytt prosjekt</Tag>}
    </>
  );

  const className = styles.card;
  const style = { "--span": span, "--span-md": tabletSpan } as CSSProperties;

  if (!hasCase(project)) {
    return (
      <div
        className={className}
        style={style}
        data-cursor={project.wip ? "wip" : undefined}
        data-reveal
      >
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/prosjekter/${project.slug}`}
      className={className}
      style={style}
      // Lenkenavnet er prosjektnavnet; beskrivelsen leses som tilleggsinfo, ikke kategoriene
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      data-cursor="link"
      data-reveal
    >
      {content}
    </Link>
  );
}
