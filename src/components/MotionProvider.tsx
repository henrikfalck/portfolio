"use client";

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

type Motion = { paused: boolean; toggle: () => void };

const MotionContext = createContext<Motion>({ paused: false, toggle: () => {} });

function subscribe(onChange: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Felles av/på for videoer og animasjoner, WCAG 2.2.2.
 * Følger prefers-reduced-motion til besøkende bruker bryteren i footeren.
 * Valget lagres bare i minnet – siden bruker ikke cookies eller localStorage.
 * Setter data-paused på <html>, så CSS-animasjonene også stopper (globals.css).
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const prefersReduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
  const [userOverride, setUserOverride] = useState<boolean | null>(null);
  const paused = userOverride ?? prefersReduced;

  useEffect(() => {
    document.documentElement.toggleAttribute("data-paused", paused);
  }, [paused]);

  return (
    <MotionContext.Provider value={{ paused, toggle: () => setUserOverride(!paused) }}>
      {children}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  return useContext(MotionContext);
}
