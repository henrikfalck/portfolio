import Link from "next/link";
import { HeaderName } from "./HeaderName";
import { Monogram } from "./Monogram";
import { NavLink } from "./NavLink";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <Link href="/" className={styles.logo} aria-label="HFM, til forsiden">
          <Monogram className={styles.monogram} />
        </Link>
        <HeaderName />
      </div>
      <nav className={styles.nav} aria-label="Hovedmeny">
        <NavLink href="/">Prosjekter</NavLink>
        <NavLink href="/om-meg">Om meg</NavLink>
      </nav>
    </header>
  );
}
