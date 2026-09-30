import { ProjectGrid } from "@/components/ProjectGrid";
import { getProjects } from "@/lib/projects";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        {/* Plassholder for den dithrede H-en fra HFM – kommer senere */}
        <div className={styles.mark} aria-hidden />
        <h1 className={styles.lead}>
          Identitets- og skriftdesigner med fokus på design som et håndverk og verktøy.
        </h1>
      </section>
      <ProjectGrid projects={getProjects()} />
    </main>
  );
}
