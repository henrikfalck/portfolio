import type { Project } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

export function ProjectGrid({ projects, title }: { projects: Project[]; title?: string }) {
  return (
    <div className={styles.grid}>
      {title && <h2 className={styles.title}>{title}</h2>}
      {projects.map((project) => (
        <ProjectCard key={project.slug} project={project} />
      ))}
    </div>
  );
}
