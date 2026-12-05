"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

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

/**
 * Horizontal featured-business scroller with autoplay (paused on hover/focus
 * or for prefers-reduced-motion), scroll progress, and end-state arrows.
 * Cards are server-rendered and passed as children.
 */
export default function FeaturedCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const hoverPausedRef = useRef(false);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 0);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < max - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateScrollState();
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateScrollState);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [updateScrollState]);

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
      if (hoverPausedRef.current) return;
      const step = stepSize(el);
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8) {
        el.scrollTo({ left: 0, behavior: "auto" });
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
  }, []);

  function stepSize(el: HTMLDivElement): number {
    const card = el.querySelector<HTMLElement>(":scope > div > :first-child");
    return card ? card.offsetWidth + 20 : 305;
  }

  function scrollByStep(direction: 1 | -1) {
    const el = trackRef.current;
    if (!el) return;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    el.scrollBy({ left: direction * stepSize(el), behavior });
  }

  return (
    <div>
      <div
        className="featured-viewport"
        ref={trackRef}
        role="region"
        aria-label="Entreprises en vedette, défilant horizontalement"
        tabIndex={0}
      >
        <div className="featured-track">{children}</div>
      </div>
      <div className="carousel-bottom-row">
        <div
          className="carousel-progress"
          role="progressbar"
          aria-label="Progression du défilement"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
        >
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-btn"
            aria-label="Entreprises vedettes précédentes"
            disabled={!canPrev}
            onClick={() => scrollByStep(-1)}
          >
            <PrevIcon />
          </button>
          <button
            type="button"
            className="carousel-btn"
            aria-label="Entreprises vedettes suivantes"
            disabled={!canNext}
            onClick={() => scrollByStep(1)}
          >
            <NextIcon />
          </button>
        </div>
      </div>
    </div>
  );
}
