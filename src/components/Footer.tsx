import { EMAIL } from "@/lib/contact";
import { ExternalLink } from "./ExternalLink";
import { Monogram } from "./Monogram";
import { MotionToggle } from "./MotionToggle";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.contact}>
        <p>
          <ExternalLink href={`mailto:${EMAIL}`}>{EMAIL}</ExternalLink>
        </p>
        <p>
          Satt i <ExternalLink href="https://abcdinamo.com/typefaces/areal">ABC Areal</ExternalLink>
        </p>
        <p>Ingen cookies i bruk.</p>
        <p>© {new Date().getFullYear()} Henrik Falck Mentzoni</p>
      </div>
      <div className={styles.bottom}>
        <MotionToggle className={styles.motionToggle} />
        <Monogram className={styles.monogram} />
      </div>
    </footer>
  );
}
