import Link from "next/link";
import { Media } from "./Media";
import { Categories, Tag } from "./Tag";
import type { Project } from "@/lib/projects";
import styles from "./ProjectCard.module.css";

/** Sett til true for å lenke kortene til prosjektsidene */
const LINK_PROJECTS: boolean = false;

type ProjectCardProps = {
  project: Project;
  priority?: boolean;
  /** Viser «Nytt prosjekt»-tagg på kortet */
  isNew?: boolean;
};

export function ProjectCard({ project, priority, isNew }: ProjectCardProps) {
  const content = (
    <>
      <div className={styles.media}>
        <Media
          slug={project.slug}
          src={project.cover}
          alt={project.alt ?? ""}
          fill
          sizes="(max-width: 1023px) 100vw, 60vw"
          priority={priority}
        />
      </div>
      <div className={styles.meta}>
        <h2 className={styles.title}>
          {project.client}
          {/* Skjermlesere leser «Berg B: Et kvalitetsstempel …» i stedet for pilen */}
          <span className="visually-hidden">:</span>{" "}
          <span className={styles.description}>
            <span aria-hidden="true">→</span> {project.description}
          </span>
        </h2>
        <Categories items={project.categories} className={styles.categories} />
      </div>
      {project.wip && <span className={`${styles.badge} mono`}>WIP</span>}
      {isNew && !project.wip && <Tag className={styles.newTag}>Nytt prosjekt</Tag>}
    </>
  );

  const className = `${styles.card} ${styles[project.size]}`;

  if (project.wip || !LINK_PROJECTS) {
    return (
      <div className={className} data-cursor={project.wip ? "wip" : undefined} data-reveal>
        {content}
      </div>
    );
  }

  return (
    <Link href={`/prosjekter/${project.slug}`} className={className} data-cursor="link" data-reveal>
      {content}
    </Link>
  );
}
