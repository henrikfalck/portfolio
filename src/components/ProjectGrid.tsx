import type { Project, ProjectSize } from "@/lib/projects";
import { columnSizes } from "@/lib/layout";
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
  // Ingen kort, ingen overskrift
  if (projects.length === 0) return null;

  // «Lignende prosjekter» står i to kolonner også på SM, men ett kort alene får hele bredden
  const smColumns = title && projects.length > 1 ? 2 : 1;
  return (
    <div className={title ? `${styles.grid} ${styles.related}` : styles.grid}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {projects.map((project, i) => (
        <ProjectCard
          key={project.slug}
          project={project}
          span={DESKTOP[project.size]}
          tabletSpan={TABLET[project.size]}
          sizes={columnSizes([1, smColumns], [TABLET[project.size], 2], [DESKTOP[project.size], 8])}
          priority={priorityFirst && i === 0}
          isNew={project.slug === newSlug}
        />
      ))}
    </div>
  );
}
