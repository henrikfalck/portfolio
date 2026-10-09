import type { CSSProperties } from "react";
import { ProjectGrid } from "@/components/ProjectGrid";
import { RotatingMonogram } from "@/components/RotatingMonogram";
import { getProjects } from "@/lib/projects";
import styles from "./page.module.css";
import { PageTransition } from "@/components/PageTransition";

export default function Home() {
  const projects = getProjects();
  // Listen er sortert på order, så første ikke-WIP er det nyeste prosjektet
  const newest = projects.find((project) => !project.wip);

  return (
    <PageTransition>
      <main className={styles.main}>
        <section className={styles.hero}>
          <RotatingMonogram className={`${styles.mark} load-in`} />
          <h1 className={`${styles.lead} load-in`} style={{ "--i": 1 } as CSSProperties}>
            Identitets- og skriftdesigner med fokus på design som et håndverk og verktøy.
          </h1>
        </section>
        <div className="load-in" style={{ "--i": 2 } as CSSProperties}>
          <ProjectGrid projects={projects} priorityFirst newSlug={newest?.slug} />
        </div>
      </main>
    </PageTransition>
  );
}
