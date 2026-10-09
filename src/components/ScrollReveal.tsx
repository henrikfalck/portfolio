"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Forsinkelse mellom elementer som kommer inn i bildet samtidig (samme rad) */
const STAGGER_MS = 90;

/**
 * Fader inn elementer med data-reveal når de scrolles inn i bildet.
 * Rendrer ingenting – setter bare data-revealed på elementene.
 *
 * Elementer som allerede er synlige ved lasting vises med en gang, så
 * ingenting skjules før JS har lastet (bra for LCP og uten JS).
 * Skjulingen skjer først når html får data-motion (se globals.css).
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pending = document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])");
    const below: HTMLElement[] = [];

    for (const el of pending) {
      if (el.getBoundingClientRect().top < window.innerHeight) {
        el.dataset.revealed = "";
      } else {
        below.push(el);
      }
    }

    document.documentElement.dataset.motion = "";

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          )
          .forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.style.setProperty("--reveal-delay", `${i * STAGGER_MS}ms`);
            el.dataset.revealed = "";
            observer.unobserve(el);
          });
      },
      // Trigges litt før elementet når bunnen, så det ikke fader inn halvveis ute av bildet
      { rootMargin: "0px 0px -8% 0px" },
    );

    below.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
