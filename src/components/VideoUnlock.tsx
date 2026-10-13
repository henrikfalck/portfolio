"use client";

import { useEffect } from "react";

/** Hendelser nettleseren regner som en handling fra brukeren */
const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;

/**
 * Starter videoer som skulle spilt (data-autoplay, se Video), men ble stoppet
 * av nettleseren, f.eks. når telefonen har strømsparing på. Første trykk
 * eller sveip på siden starter dem.
 * Rendrer ingenting.
 */
export function VideoUnlock() {
  useEffect(() => {
    const play = () => {
      for (const video of document.querySelectorAll<HTMLVideoElement>("video[data-autoplay]")) {
        if (video.paused) video.play().catch(() => {});
      }
    };

    for (const type of GESTURES) {
      window.addEventListener(type, play, { passive: true, capture: true });
    }
    return () => {
      for (const type of GESTURES) {
        window.removeEventListener(type, play, { capture: true });
      }
    };
  }, []);

  return null;
}
