import Link from "next/link";
import { Media } from "./Media";
import type { Project } from "@/lib/projects";
import styles from "./ProjectCard.module.css";

export function ProjectCard({ project, priority }: { project: Project; priority?: boolean }) {
  const content = (
    <>
      <div className={styles.media}>
        <Media
          slug={project.slug}
          src={project.cover}
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 60vw"
          priority={priority}
        />
      </div>
      <div className={styles.meta}>
        <h2 className={styles.title}>
          {project.client} → {project.description}
        </h2>
        {project.deliverables.length > 0 && (
          <p className={`${styles.deliverables} semi-mono`}>
            {project.deliverables.join(", ")}
          </p>
        )}
      </div>
      {project.wip && <span className={`${styles.badge} mono`}>WIP</span>}
    </>
  );

  const className = `${styles.card} ${styles[project.size]}`;

  if (project.wip) {
    return (
      <div className={className} data-cursor="wip">
        {content}
      </div>
    );
  }

  return (
    <Link href={`/prosjekter/${project.slug}`} className={className} data-cursor="link">
      {content}
    </Link>
  );
}
