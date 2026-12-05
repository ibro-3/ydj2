"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Horizontal featured-business scroller with autoplay (paused on hover /
 * focus, and for prefers-reduced-motion), replacing tiny-slider.
 * Cards are server-rendered and passed as children.
 */
export default function FeaturedCarousel({ children }: { children: ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let paused = false;
    const onEnter = () => (paused = true);
    const onLeave = () => (paused = false);
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("focusin", onEnter);
    el.addEventListener("focusout", onLeave);
    const timer = window.setInterval(() => {
      if (paused) return;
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
  }, []);

  return (
    <div className="featured-viewport" ref={trackRef} aria-label="Entreprises en vedette">
      <div className="featured-track">{children}</div>
    </div>
  );
}
