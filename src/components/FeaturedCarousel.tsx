"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

function PrevIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function NextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 4 14 8-14 8z" />
    </svg>
  );
}

/**
 * Horizontal featured-business scroller with autoplay (paused on hover/focus,
 * via the explicit pause button, or for prefers-reduced-motion), replacing
 * tiny-slider. Cards are server-rendered and passed as children.
 */
export default function FeaturedCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hoverPausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onEnter = () => {
      hoverPausedRef.current = true;
    };
    const onLeave = () => {
      hoverPausedRef.current = false;
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onEnter);
    el.addEventListener("focusout", onLeave);
    const timer = window.setInterval(() => {
      if (paused || hoverPausedRef.current) return;
      const step = 305;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 4000);
    return () => {
      window.clearInterval(timer);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("focusin", onEnter);
      el.removeEventListener("focusout", onLeave);
    };
  }, [paused]);

  function scrollByStep(direction: 1 | -1) {
    trackRef.current?.scrollBy({ left: direction * 305, behavior: "smooth" });
  }

  return (
    <div>
      <div className="carousel-controls">
        <button
          type="button"
          className="carousel-btn"
          aria-label="Entreprises vedettes précédentes"
          onClick={() => scrollByStep(-1)}
        >
          <PrevIcon />
        </button>
        <button
          type="button"
          className="carousel-btn"
          aria-pressed={paused}
          aria-label={paused ? "Reprendre le défilement automatique" : "Mettre le défilement automatique en pause"}
          title={paused ? "Reprendre le défilement" : "Mettre en pause"}
          onClick={() => setPaused((v) => !v)}
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button
          type="button"
          className="carousel-btn"
          aria-label="Entreprises vedettes suivantes"
          onClick={() => scrollByStep(1)}
        >
          <NextIcon />
        </button>
      </div>
      <div className="featured-viewport" ref={trackRef} aria-label="Entreprises en vedette">
        <div className="featured-track">{children}</div>
      </div>
    </div>
  );
}
