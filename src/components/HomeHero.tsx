"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const POPULAR_SEARCHES = ["Restaurant", "Hôtel", "Clinique", "Pharmacie", "Banque"];

interface HomeHeroProps {
  /** Top districts (quartiers) by business count, for the working zone picker. */
  districts?: { name: string; count: number }[];
}

export default function HomeHero({ districts = [] }: HomeHeroProps) {
  const router = useRouter();
  const [district, setDistrict] = useState<string | null>(null);
  const [cityOpen, setCityOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  // Derived during render (rerender-derived-state-no-effect): mirrors the
  // source site's onfocus/onblur button-text swap without an effect.
  const buttonLabel = focused || query.trim() !== "" ? "Chercher par mot clé" : "Chercher tout";

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (district) params.set("district", district);
    const qs = params.toString();
    router.push(qs ? `/annuaire?${qs}` : "/annuaire");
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
                {district ?? "Djibouti"} <i className="fi fi-chevron-down" aria-hidden="true" />
              </button>
              {cityOpen ? (
                <span className="city-menu" role="listbox" aria-label="Choisir un quartier ou une zone">
                  <button
                    type="button"
                    role="option"
                    aria-checked={district === null}
                    onClick={() => {
                      setDistrict(null);
                      setCityOpen(false);
                    }}
                  >
                    Djibouti (tout)
                  </button>
                  {districts.map((d) => (
                    <button
                      key={d.name}
                      type="button"
                      role="option"
                      aria-checked={district === d.name}
                      onClick={() => {
                        setDistrict(d.name);
                        setCityOpen(false);
                      }}
                    >
                      {d.name}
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

          <div className="popular-searches">
            <span className="text-muted">Recherches populaires :</span>
            {POPULAR_SEARCHES.map((term) => (
              <a key={term} href={`/annuaire?q=${encodeURIComponent(term)}`}>
                {term}
              </a>
            ))}
          </div>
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
