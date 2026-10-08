import Link from "next/link";
import { HeaderName } from "./HeaderName";
import { Monogram } from "./Monogram";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <Link href="/" className={styles.logo} aria-label="Til forsiden">
          <Monogram className={styles.monogram} />
        </Link>
        <HeaderName />
      </div>
    </header>
  );
}
