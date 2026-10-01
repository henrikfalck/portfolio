"use client";

import { useEffect, useState } from "react";
import styles from "./Header.module.css";

/** Navnet i headeren fades ut når siden er scrollet, så det ikke legger seg oppå innholdet */
export function HeaderName() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <p className={styles.name} data-hidden={scrolled || undefined}>
      Henrik Falck Mentzoni
    </p>
  );
}
