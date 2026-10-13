import { ExternalLink } from "./ExternalLink";
import { Monogram } from "./Monogram";
import { MotionToggle } from "./MotionToggle";
import styles from "./Footer.module.css";

const buildTime = new Date(process.env.BUILD_TIME ?? Date.now());

const formatted = new Intl.DateTimeFormat("nb-NO", {
  timeZone: "Europe/Oslo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
})
  .format(buildTime)
  .replace(",", "");

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.text}>
        <div className={styles.group}>
          <p>© {buildTime.getFullYear()} Henrik Falck Mentzoni</p>
          <p>Ingen cookies i bruk på denne siden.</p>
        </div>
        <p>
          Satt i{" "}
          <ExternalLink href="https://abcdinamo.com/typefaces/areal">ABC Areal</ExternalLink>
          .
        </p>
        <div className={styles.group}>
          <p className={styles.muted}><span aria-hidden="true">&uarr;</span> Sist oppdatert</p>
          <p className="mono">
            <time dateTime={buildTime.toISOString()}>{formatted}</time>
          </p>
        </div>
        <MotionToggle className={styles.motionToggle} />
      </div>
      <Monogram className={styles.monogram} />
    </footer>
  );
}
