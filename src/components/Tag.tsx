import type { ReactNode } from "react";
import styles from "./Tag.module.css";

/** Merkelapp på kort, f.eks. «Nytt prosjekt» (Figma: Tag/New) */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={`${styles.tag} mono ${className ?? ""}`}>{children}</span>;
}

/** Rad med kategorier (Figma: Category) */
export function Categories({ items, className }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;

  return (
    <ul className={`${styles.categories} ${className ?? ""}`}>
      {items.map((item) => (
        <li key={item} className={`${styles.category} mono`}>
          {item}
        </li>
      ))}
    </ul>
  );
}
