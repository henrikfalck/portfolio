"use client";

import { useMotion } from "./MotionProvider";
import styles from "./MotionToggle.module.css";

/** Bryter for videoer og animasjoner (Figma: Motion Toggle). På = animasjoner er skrudd av */
export function MotionToggle({ className }: { className?: string }) {
  const { paused, toggle } = useMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={paused}
      onClick={toggle}
      className={[styles.toggle, className].filter(Boolean).join(" ")}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} />
      </span>
      Skru av animasjoner og video
    </button>
  );
}
