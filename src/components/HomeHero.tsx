"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import AnimatedNumber from "./AnimatedNumber";
import { REGIONS } from "@/lib/regions";

const POPULAR_SEARCHES = ["Restaurant", "Hôtel", "Clinique", "Pharmacie", "Banque"];

interface HomeHeroProps {
  stats?: { businesses: number; categories: number };
}

/**
 * Hero with a region picker in the title. The region word auto-cycles through
 * the six regions with a slot-roll animation; opening the picker pauses the
 * cycle and choosing a region pins it (and the search filter) until reload.
 */
export default function HomeHero({ stats }: HomeHeroProps) {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);
  const [rollIndex, setRollIndex] = useState(0);
  const [snapping, setSnapping] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cityOpen, setCityOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Auto-cycle the displayed region every ~2.8s while unpinned and closed.
  useEffect(() => {
    if (pinned || cityOpen || reducedMotion) return;
    const timer = window.setInterval(() => setRollIndex((i) => i + 1), 2800);
    return () => window.clearInterval(timer);
  }, [pinned, cityOpen, reducedMotion]);

  // Seamless loop: after rolling onto the duplicated first word, snap back.
  useEffect(() => {
    if (rollIndex !== REGIONS.length) return;
    const timer = window.setTimeout(() => {
      setSnapping(true);
      setRollIndex(0);
      window.setTimeout(() => setSnapping(false), 60);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [rollIndex]);

  const displayed = pinned ? (selected ?? "Djibouti") : REGIONS[rollIndex % REGIONS.length];
  const trackIndex = pinned ? REGIONS.indexOf((selected ?? "Djibouti") as (typeof REGIONS)[number]) : rollIndex;

  function selectRegion(region: string | null) {
    setSelected(region);
    setPinned(true);
    setSnapping(false);
    setRollIndex(region ? REGIONS.indexOf(region as (typeof REGIONS)[number]) : 0);
    setCityOpen(false);
  }

  // Derived during render (rerender-derived-state-no-effect): mirrors the
  // source site's onfocus/onblur button-text swap without an effect.
  const buttonLabel = focused || query.trim() !== "" ? "Chercher par mot clé" : "Chercher tout";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (pinned && selected) params.set("region", selected);
    const qs = params.toString();
    router.push(qs ? `/annuaire?${qs}` : "/annuaire");
  }

  return (
    <section className="hero-bleed" aria-label="Recherche d'entreprises à Djibouti">
      <div className="hero-bg" aria-hidden="true">
        <div className="hero-photo">
          <Image
            src="/assets/hero/herrr.webp"
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 62vw, 100vw"
          />
        </div>
        <div className="hero-gradient" />
        <div className="hero-sheen" />
        <div className="hero-sheen hero-sheen-2" />
      </div>

      <div className="container hero-bleed-inner">
        <div className="hero-copy-bleed">
          <p className="hero-eyebrow anim-in anim-down">Annuaire local · Djibouti</p>

          <h1 className="hero-title anim-in" style={{ animationDelay: ".15s" }}>
            Trouvez une entreprise de confiance à{" "}
            <span className={`city-picker${cityOpen ? " is-open" : ""}`}>
              <button
                type="button"
                className="city-toggle"
                aria-haspopup="listbox"
                aria-expanded={cityOpen}
                aria-label={`Choisir la région, actuellement ${displayed}`}
                onClick={() => setCityOpen((v) => !v)}
              >
                <span className="sr-only">{displayed}</span>
                <span className="roll-window" aria-hidden="true">
                  <span
                    className={`roll-track${snapping ? " is-snapping" : ""}`}
                    style={{ transform: `translateY(-${trackIndex * 1.12}em)` }}
                  >
                    {[...REGIONS, REGIONS[0]].map((region, i) => (
                      <span key={`${region}-${i}`} className="roll-word gold-shimmer">
                        {region}
                      </span>
                    ))}
                  </span>
                </span>{" "}
                <i className="fi fi-chevron-down" aria-hidden="true" />
              </button>
              {cityOpen ? (
                <span className="city-menu" role="listbox" aria-label="Choisir une région">
                  <button
                    type="button"
                    role="option"
                    aria-checked={pinned && selected === null}
                    className={pinned && selected === null ? "is-selected" : ""}
                    onClick={() => selectRegion(null)}
                  >
                    Djibouti (tout)
                  </button>
                  {REGIONS.filter((r) => r !== "Djibouti").map((region) => (
                    <button
                      key={region}
                      type="button"
                      role="option"
                      aria-checked={pinned && selected === region}
                      className={pinned && selected === region ? "is-selected" : ""}
                      onClick={() => selectRegion(region)}
                    >
                      {region}
                    </button>
                  ))}
                </span>
              ) : null}
            </span>
          </h1>

          <p className="hero-sub anim-in" style={{ animationDelay: ".3s" }}>
            Entrez en contact directement via WhatsApp, Email, Téléphone ou Réseaux sociaux.
          </p>

          <form className="search-pill anim-in" style={{ animationDelay: ".45s" }} onSubmit={onSubmit} role="search">
            <label className="search-icon" htmlFor="hero-search">
              <i className="fi fi-search" aria-hidden="true" />
              <span className="sr-only">Rechercher</span>
            </label>
            <input
              id="hero-search"
              type="text"
              name="keyword"
              autoComplete="off"
              placeholder="Ex: restaurant, clinique, salle de sport…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
            <button className="btn btn-yellow btn-lg" type="submit">
              {buttonLabel}
            </button>
          </form>

          <div className="popular-searches anim-in" style={{ animationDelay: ".6s" }}>
            <span className="popular-label">Recherches populaires :</span>
            {POPULAR_SEARCHES.map((term) => (
              <a key={term} href={`/annuaire?q=${encodeURIComponent(term)}`}>
                {term}
              </a>
            ))}
          </div>

          {stats ? (
            <div className="hero-stats anim-in" style={{ animationDelay: ".75s" }}>
              <div className="hero-stat">
                <strong><AnimatedNumber value={stats.businesses} /></strong>
                <span>entreprises référencées</span>
              </div>
              <div className="hero-stat">
                <strong><AnimatedNumber value={stats.categories} /></strong>
                <span>catégories actives</span>
              </div>
              <div className="hero-stat">
                <strong>Contact direct</strong>
                <span>WhatsApp, téléphone &amp; email</span>
              </div>
            </div>
          ) : null}
        </div>

        <div className="hero-chip hero-chip-1" aria-hidden="true">
          <i className="fi fi-building" /> {stats ? `${stats.businesses} entreprises` : "Entreprises locales"}
        </div>
        <div className="hero-chip hero-chip-2" aria-hidden="true">
          <i className="fi fi-whatsapp" /> Contact WhatsApp direct
        </div>
      </div>

      <div className="hero-wave" aria-hidden="true">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,48 C240,80 480,16 720,32 C960,48 1200,80 1440,40 L1440,80 L0,80 Z" />
        </svg>
      </div>
    </section>
  );
}
