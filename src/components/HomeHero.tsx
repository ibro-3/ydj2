"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const CITIES = ["Djibouti", "Tadjoura", "Oblock", "Arta", "Ali Sabieh", "Dickil"];

export default function HomeHero() {
  const router = useRouter();
  const [city, setCity] = useState(CITIES[0]);
  const [cityOpen, setCityOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  // Derived during render (rerender-derived-state-no-effect): mirrors the
  // source site's onfocus/onblur button-text swap without an effect.
  const buttonLabel = focused || query.trim() !== "" ? "Chercher par mot clé" : "Chercher tout";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/annuaire?q=${encodeURIComponent(q)}` : "/annuaire");
  }

  return (
    <section className="hero container">
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 className="hero-title">
            Trouvez une entreprise de confiance à{" "}
            <span className="city-picker">
              <button
                type="button"
                className="city-toggle"
                aria-haspopup="listbox"
                aria-expanded={cityOpen}
                onClick={() => setCityOpen((v) => !v)}
              >
                {city} <i className="fi fi-chevron-down" aria-hidden="true" />
              </button>
              {cityOpen ? (
                <span className="city-menu" role="listbox" aria-label="Choisir une ville">
                  {CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="option"
                      aria-checked={c === city}
                      onClick={() => {
                        setCity(c);
                        setCityOpen(false);
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </span>
              ) : null}
            </span>
          </h1>
          <p className="hero-sub">
            Entrez en contact directement via WhatsApp, Email, Téléphone ou Réseaux sociaux.
          </p>

          <form className="search-pill" onSubmit={onSubmit} role="search">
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
        </div>

        <div className="hero-img-wrap">
          <Image
            src="/assets/hero/herrr.webp"
            alt="Entreprises et services à Djibouti"
            fill
            priority
            sizes="(min-width: 1024px) 634px, 100vw"
          />
        </div>
      </div>
    </section>
  );
}
