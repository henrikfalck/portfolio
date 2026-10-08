import type { ReactNode } from "react";
import styles from "./Tag.module.css";

/** Liten merkelapp, f.eks. «Nytt prosjekt» på kort */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={[styles.tag, "mono", className].filter(Boolean).join(" ")}>{children}</span>;
}
