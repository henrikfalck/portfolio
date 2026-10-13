import type { Metadata } from "next";
import Link from "next/link";
import styles from "./not-found.module.css";
import { PageTransition } from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "Fant ikke siden",
};

export default function NotFound() {
  return (
    <PageTransition>
      <main className={styles.main} data-theme="dark">
        <h1 className={`${styles.code} mono`}>404</h1>
        <div className={styles.body}>
          <p>Det har skjedd en feil her. Kan være min skyld, kan være noe rart som har skjedd</p>
          <Link href="/" className={`${styles.button} mono`}>
            Gå til forsiden
          </Link>
        </div>
      </main>
    </PageTransition>
  );
}
