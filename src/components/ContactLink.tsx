"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import navStyles from "./NavLink.module.css";
import { EMAIL } from "@/lib/contact";
import styles from "./ContactLink.module.css";

const TOAST_MS = 5000;

type Toast = { message: ReactNode; failed: boolean };

/**
 * «Kontakt» i menyen. På PC kopieres adressen og en toast bekrefter det.
 * På mobil, med cmd/ctrl-klikk og uten JS er det en vanlig e-postlenke.
 */
export function ContactLink() {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Portalen kan bare lages i nettleseren
  const isClient = useSyncExternalStore(noop, () => true, () => false);

  // Feilmeldingen har en lenke og blir stående til den lukkes med Escape eller lenken brukes
  useEffect(() => {
    if (!toast?.failed) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setToast(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [toast]);

  function hideLater() {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(null), TOAST_MS);
  }

  const mailLink = (label: string) => (
    <a href={`mailto:${EMAIL}`} onClick={() => setToast(null)}>
      {label}
    </a>
  );

  async function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || matchMedia("(hover: none)").matches) return;
    event.preventDefault();
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(EMAIL);
      setToast({
        message: (
          <>
            {EMAIL} er kopiert. {mailLink("Skriv e-post")}
          </>
        ),
        failed: false,
      });
      hideLater();
    } catch {
      setToast({
        message: (
          <>
            Kunne ikke kopiere. Send en e-post til{" "}
            {mailLink(EMAIL)}.
          </>
        ),
        failed: true,
      });
    }
  }

  return (
    <>
      <a href={`mailto:${EMAIL}`} className={`${navStyles.link} mono`} onClick={onClick}>
        Kontakt
      </a>
      {isClient &&
        // Utenfor menypillen (backdrop-filter der ville låst position: fixed til den), men i
        // headeren, så lenken i toasten kommer rett etter «Kontakt» med Tab
        createPortal(
          <div
            role="status"
            className={styles.region}
            // Toasten blir stående så lenge musa er over den eller lenken har fokus
            onFocus={() => clearTimeout(timer.current)}
            onBlur={() => toast && !toast.failed && hideLater()}
            onMouseEnter={() => clearTimeout(timer.current)}
            onMouseLeave={() => toast && !toast.failed && hideLater()}
          >
            {toast && <p className={styles.toast}>{toast.message}</p>}
          </div>,
          document.querySelector("body > header") ?? document.body,
        )}
    </>
  );
}

const noop = () => () => {};
