import type { ReactNode } from "react";
import styles from "./ExternalLink.module.css";

/** Tekstlenke med ↗ og understrek (Figma: External Link) */
export function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  // E-post åpnes i e-postprogrammet, alt annet i ny fane
  const external = /^https?:/.test(href);

  return (
    <a
      href={href}
      className={`${styles.link} mono`}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
      <span className={styles.arrow} aria-hidden>
        ↗
      </span>
      {external && <span className="visually-hidden"> (åpnes i ny fane)</span>}
    </a>
  );
}

/** Rad med eksterne lenker, f.eks. kontaktlenker på «Om meg» */
export function LinkRow({ links }: { links: [label: string, href: string][] }) {
  if (links.length === 0) return null;

  return (
    <ul className={styles.row}>
      {links.map(([label, href]) => (
        <li key={href}>
          <ExternalLink href={href}>{label}</ExternalLink>
        </li>
      ))}
    </ul>
  );
}
