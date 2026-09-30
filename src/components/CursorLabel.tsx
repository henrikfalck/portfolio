"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CursorLabel.module.css";

type Variant = "link" | "wip";

const LABELS: Record<Variant, string> = {
  link: "Gå til case →",
  wip: "Kommer snart!",
};

/**
 * Viser en merkelapp som følger musepekeren over elementer med
 * data-cursor="link" eller data-cursor="wip". Kun for enheter med mus.
 */
export function CursorLabel() {
  const ref = useRef<HTMLDivElement>(null);
  const [variant, setVariant] = useState<Variant | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!mq.matches) return;

    function onMove(event: PointerEvent) {
      const target = (event.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      setVariant((target?.dataset.cursor as Variant | undefined) ?? null);
      if (ref.current) {
        ref.current.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      }
    }

    function onLeave() {
      setVariant(null);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={ref} className={styles.anchor} aria-hidden>
      {variant && (
        <span className={`${styles.label} ${styles[variant]} mono`}>{LABELS[variant]}</span>
      )}
    </div>
  );
}
