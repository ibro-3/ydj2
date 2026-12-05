"use client";

import { useState } from "react";

interface NewsTickerProps {
  items: string[];
}

/** ACTUS-style scrolling info band. Pausable, duplicates hidden from AT. */
export default function NewsTicker({ items }: NewsTickerProps) {
  const [paused, setPaused] = useState(false);
  if (items.length === 0) return null;

  const group = (hidden: boolean) => (
    <span className="ticker-group" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span className="ticker-item" key={`${item}-${i}`}>
          {item}
        </span>
      ))}
    </span>
  );

  return (
    <div className="ticker-band" aria-label="Informations Yellow Djibouti">
      <span className="ticker-label">
        <i className="fi fi-rss" aria-hidden="true" /> INFOS
      </span>
      <div className="ticker-viewport">
        <div className={`ticker-track${paused ? " is-paused" : ""}`}>
          {group(false)}
          {group(true)}
        </div>
      </div>
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <button
        type="button"
        className="ticker-pause"
        aria-pressed={paused}
        aria-label={paused ? "Reprendre le défilement des informations" : "Mettre le défilement des informations en pause"}
        title={paused ? "Reprendre" : "Pause"}
        onClick={() => setPaused((v) => !v)}
      >
        {paused ? (
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="m6 4 14 8-14 8z" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>
        )}
      </button>
    </div>
  );
}
