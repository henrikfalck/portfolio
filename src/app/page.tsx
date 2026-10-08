import { ProjectGrid } from "@/components/ProjectGrid";
import { RotatingMonogram } from "@/components/RotatingMonogram";
import { getProjects } from "@/lib/projects";
import styles from "./page.module.css";

export default function Home() {
  const projects = getProjects();
  // Listen er sortert på order, så første ikke-WIP er det nyeste prosjektet
  const newest = projects.find((project) => !project.wip);

  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <RotatingMonogram className={styles.mark} />
        <h1 className={styles.lead}>
          Identitets- og skriftdesigner med fokus på design som et håndverk og verktøy.
        </h1>
      </section>
      <ProjectGrid projects={projects} priorityFirst newSlug={newest?.slug} />
    </main>
  );
}
