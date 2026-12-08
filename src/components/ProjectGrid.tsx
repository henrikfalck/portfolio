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

type Layout = { columns: number; span: Record<ProjectSize, number> };

/** 8 kolonner på desktop, 2 på MD (store kort over hele bredden) */
const DESKTOP: Layout = { columns: 8, span: { large: 5, medium: 4, small: 3 } };
const TABLET: Layout = { columns: 2, span: { large: 2, medium: 1, small: 1 } };

/** Kolonner per kort. Kortene fyller rader, og kolonner som blir til overs går til det smaleste kortet i raden */
function columnSpans(projects: Project[], { columns, span }: Layout) {
  const spans: number[] = [];
  let row: number[] = [];
  const used = () => row.reduce((sum, n) => sum + n, 0);

  const flush = () => {
    for (let free = columns - used(); free > 0; free--) {
      row[row.indexOf(Math.min(...row))]++;
    }
    spans.push(...row);
    row = [];
  };

  for (const { size } of projects) {
    if (used() + span[size] > columns) flush();
    row.push(span[size]);
  }
  flush();
  return spans;
}

export function ProjectGrid({ projects, title, priorityFirst, newSlug }: ProjectGridProps) {
  const desktop = columnSpans(projects, DESKTOP);
  const tablet = columnSpans(projects, TABLET);

  return (
    <div className={title ? `${styles.grid} ${styles.related}` : styles.grid}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {projects.map((project, i) => (
        <ProjectCard
          key={project.slug}
          project={project}
          span={desktop[i]}
          tabletSpan={tablet[i]}
          priority={priorityFirst && i === 0}
          isNew={project.slug === newSlug}
        />
      ))}
    </div>
  );
}
