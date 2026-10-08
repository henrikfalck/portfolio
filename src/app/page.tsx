import { RotatingMonogram } from "@/components/RotatingMonogram";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <h1 className={`${styles.status} mono tabular`}>Under utvikling</h1>
      <RotatingMonogram className={styles.mark} />
      <div className={styles.bio}>
        <p>
          Henrik Falck Mentzoni er en designer med fokus på struktur, skrift og godt håndverk. Han
          utvikler identiteter, digitale grensesnitt og systemer basert på tydelige prinsipper,
          presise valg og et gjennomført visuelt språk.
        </p>
        <p>
          Arbeidet hans kombinerer typografi, visuell logikk og metodisk utvikling – med mål om
          løsninger som fungerer over tid og på tvers av flater. Resultatet er design som er like
          robuste i bruk som de er klare i uttrykket.
        </p>
      </div>
    </main>
  );
}
