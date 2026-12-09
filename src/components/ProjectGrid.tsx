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

/**
 * `sizes` for et kort som spenner `n` av `k` kolonner: (innholdsbredde + gutter) * n/k - gutter.
 * Marg, gutter og maks innholdsbredde (1560) er de samme som i globals.css, i px fordi sizes ikke kjenner rot-fonten.
 */
const cardWidth = (n: number, k: number, pad: number) =>
  `calc((min(100vw - ${2 * pad}px, 1560px) + 16px) * ${n / k} - 16px)`;

export function ProjectGrid({ projects, title, priorityFirst, newSlug }: ProjectGridProps) {
  // «Lignende prosjekter» står i to kolonner også på SM
  const smColumns = title ? 2 : 1;
  return (
    <div className={title ? `${styles.grid} ${styles.related}` : styles.grid}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {projects.map((project, i) => (
        <ProjectCard
          key={project.slug}
          project={project}
          span={DESKTOP[project.size]}
          tabletSpan={TABLET[project.size]}
          sizes={[
            `(max-width: 599px) ${cardWidth(1, smColumns, 16)}`,
            `(max-width: 1023px) ${cardWidth(TABLET[project.size], 2, 24)}`,
            cardWidth(DESKTOP[project.size], 8, 32),
          ].join(", ")}
          priority={priorityFirst && i === 0}
          isNew={project.slug === newSlug}
        />
      ))}
    </div>
  );
}
