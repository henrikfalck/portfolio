import { ProjectGrid } from "@/components/ProjectGrid";
import { RotatingMonogram } from "@/components/RotatingMonogram";
import { getProjects } from "@/lib/projects";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <RotatingMonogram className={styles.mark} />
        <h1 className={styles.lead}>
          Identitets- og skriftdesigner med fokus på design som et håndverk og verktøy.
        </h1>
      </section>
      <ProjectGrid projects={getProjects()} priorityFirst />
    </main>
  );
}
