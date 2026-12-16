"use client";

import { useEffect, useRef, useState } from "react";
import { useMotion } from "./MotionProvider";

type VideoProps = {
  src: string;
  poster?: string;
  /** «none» når reservebildet allerede dekker det besøkende ser før play */
  preload?: "none" | "metadata";
  className?: string;
};

/**
 * Lydløs, loopende video som spiller når den er synlig, og stopper når
 * besøkende har skrudd av animasjoner (se MotionProvider).
 * Uten autoPlay i HTML-en, så den ikke starter før innstillingen er lest.
 */
export function Video({ src, poster, preload = "metadata", className }: VideoProps) {
  const ref = useRef<HTMLVideoElement>(null);
  const { paused } = useMotion();
  const [visible, setVisible] = useState(false);
  const shouldPlay = visible && !paused;

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (shouldPlay) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldPlay]);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      muted
      loop
      playsInline
      preload={preload}
      poster={poster}
      aria-hidden="true"
      // VideoUnlock prøver igjen ved første trykk hvis nettleseren blokkerte play()
      data-autoplay={shouldPlay || undefined}
    />
  );
}
