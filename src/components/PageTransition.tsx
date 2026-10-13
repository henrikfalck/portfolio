import { ViewTransition, type ReactNode } from "react";

/**
 * Fader sideinnholdet ut og inn ved navigasjon mellom sider (View Transitions API).
 * Må ligge i hver page.tsx – layouten blir stående ved navigasjon, så der trigges ikke overgangen.
 * Header og footer er utenfor, og står derfor i ro. Animasjonen er definert i globals.css.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-fade" exit="page-fade" default="none">
      {children}
    </ViewTransition>
  );
}
