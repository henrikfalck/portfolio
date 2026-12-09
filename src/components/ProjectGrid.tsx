import type { Project, ProjectSize } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

type ProjectGridProps = {
  projects: Project[];
  title?: string;
  /** Første kort er LCP-bildet (forsiden) */
  priorityFirst?: boolean;
  /** Slug til prosjektet som får «Nytt prosjekt»-taggen */
  newSlug?: string;
};

/** Kolonner per størrelse: 8 kolonner på desktop, 2 på MD (store kort over hele bredden) */
const DESKTOP: Record<ProjectSize, number> = { large: 5, medium: 4, small: 3 };
const TABLET: Record<ProjectSize, number> = { large: 2, medium: 1, small: 1 };

export function ProjectGrid({ projects, title, priorityFirst, newSlug }: ProjectGridProps) {
  return (
    <div className={title ? `${styles.grid} ${styles.related}` : styles.grid}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {projects.map((project, i) => (
        <ProjectCard
          key={project.slug}
          project={project}
          span={DESKTOP[project.size]}
          tabletSpan={TABLET[project.size]}
          priority={priorityFirst && i === 0}
          isNew={project.slug === newSlug}
        />
      ))}
    </div>
  );
}
