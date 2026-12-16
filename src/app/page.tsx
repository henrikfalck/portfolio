import type { CSSProperties } from "react";
import { PageTransition } from "@/components/PageTransition";
import { ProjectGrid } from "@/components/ProjectGrid";
import { Categories } from "@/components/Tag";
import { getProjects } from "@/lib/projects";
import styles from "./page.module.css";

const SERVICES = ["Visuelle identiteter", "Skriftdesign", "UI"];

export default function Home() {
  const projects = getProjects();
  // Listen er sortert på order, så første ikke-WIP er det nyeste prosjektet
  const newest = projects.find((project) => !project.wip);

  return (
    <PageTransition>
      <main className={styles.main}>
        <section className={styles.intro}>
          <h1 className={`${styles.lead} load-in`}>
            Henrik Falck Mentzoni (*&nbsp;1996) er en frilans grafisk designer med fokus på visuelle
            identiteter og skriftdesign.
          </h1>
          {/* <p className={`${styles.status} mono load-in`} style={{ "--i": 1 } as CSSProperties}>
            Ledig for oppdrag
          </p> */}
          <div className={`${styles.services} load-in`} style={{ "--i": 2 } as CSSProperties}>
            <h2 className="label">Tjenester</h2>
            <Categories items={SERVICES} />
          </div>
        </section>
        <div className="load-in" style={{ "--i": 3 } as CSSProperties}>
          <ProjectGrid projects={projects} priorityFirst newSlug={newest?.slug} />
        </div>
      </main>
    </PageTransition>
  );
}
