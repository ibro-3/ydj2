"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumberFr } from "@/lib/format";

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
}

/** Count-up number triggered on first visibility (instant under reduced-motion). */
export default function AnimatedNumber({ value, suffix = "" }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCurrent(value);
      return;
    }
    let raf = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        const duration = 900;
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          setCurrent(Math.round(eased * value));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  const final = `${formatNumberFr(value)}${suffix}`;
  return (
    <span ref={ref}>
      <span aria-hidden="true">{formatNumberFr(current)}{suffix}</span>
      <span className="sr-only">{final}</span>
    </span>
  );
}
