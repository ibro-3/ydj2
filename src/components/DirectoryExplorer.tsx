"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { formatNumberFr, formatRatingFr, telHref, whatsappHref } from "@/lib/format";
import { filterBusinesses, type BusinessSort } from "@/lib/search";
import { REGIONS } from "@/lib/regions";
import { CATEGORY_GROUP_ORDER } from "@/lib/taxonomy";
import type { SlimBusiness } from "@/lib/types";

interface CategoryOption {
  id: number;
  name: string;
  slug: string;
  group: string;
  count: number;
}

interface DistrictOption {
  name: string;
  count: number;
}

interface DirectoryExplorerProps {
  businesses: SlimBusiness[];
  categories: CategoryOption[];
  districts: DistrictOption[];
  initialQuery?: string;
  initialCategoryId?: number | null;
  initialDistrict?: string | null;
  initialRegion?: string | null;
  initialContactOnly?: boolean;
  initialSort?: BusinessSort;
}

const PAGE_SIZE = 20;
const QUICK_CATEGORY_NAMES = ["Hôtel", "Restaurant", "Clinique", "Pharmacie", "Banque", "Informatique et bureautique"];
const SORT_OPTIONS: { value: BusinessSort; label: string }[] = [
  { value: "relevance", label: "Pertinence" },
  { value: "rating", label: "Mieux notés" },
  { value: "az", label: "Nom A → Z" },
];

/** Directory search/filter/list with contact actions and "Voir plus" pagination. */
export default function DirectoryExplorer({
  businesses,
  categories,
  districts,
  initialQuery = "",
  initialCategoryId = null,
  initialDistrict = null,
  initialRegion = null,
  initialContactOnly = false,
  initialSort = "relevance",
}: DirectoryExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState<number | null>(initialCategoryId);
  const [district, setDistrict] = useState<string | null>(initialDistrict);
  const [region, setRegion] = useState<string | null>(initialRegion);
  const [contactOnly, setContactOnly] = useState(initialContactOnly);
  const [sort, setSort] = useState<BusinessSort>(initialSort);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Re-sync when the URL changes (e.g. browser Back) — React's
  // "adjust state during render" pattern for prop changes.
  const router = useRouter();
  const pathname = usePathname();
  const initialKey = `${initialQuery}|${initialCategoryId}|${initialDistrict}|${initialRegion}|${initialContactOnly}|${initialSort}`;
  const [prevInitialKey, setPrevInitialKey] = useState(initialKey);
  if (initialKey !== prevInitialKey) {
    setPrevInitialKey(initialKey);
    setQuery(initialQuery);
    setCategoryId(initialCategoryId);
    setDistrict(initialDistrict);
    setRegion(initialRegion);
    setContactOnly(initialContactOnly);
    setSort(initialSort);
    setVisibleCount(PAGE_SIZE);
  }

  // URL reflects filter state (shareable links, working Back button), debounced.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (categoryId !== null) params.set("category", String(categoryId));
      if (district) params.set("district", district);
      if (region) params.set("region", region);
      if (contactOnly) params.set("contact", "1");
      if (sort !== "relevance") params.set("sort", sort);
      const qs = params.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      if (target !== `${window.location.pathname}${window.location.search}`) {
        router.replace(target, { scroll: false });
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [query, categoryId, district, region, contactOnly, sort, pathname, router]);

  const filtered = useMemo(
    () => filterBusinesses(businesses, { query, categoryId, district, region, contactOnly, sort }),
    [businesses, query, categoryId, district, region, contactOnly, sort],
  );
  const visible = filtered.slice(0, visibleCount);

  const hasActiveFilters = query.trim() !== "" || categoryId !== null || district !== null || region !== null || contactOnly || sort !== "relevance";

  const groupedCategories = useMemo(
    () =>
      CATEGORY_GROUP_ORDER.map((group) => ({
        group,
        items: categories.filter((c) => c.group === group),
      })).filter((g) => g.items.length > 0),
    [categories],
  );

  const quickChips = QUICK_CATEGORY_NAMES.map((name) => categories.find((c) => c.name === name)).filter(
    (c): c is CategoryOption => Boolean(c),
  );

  function resetVisible() {
    setVisibleCount(PAGE_SIZE);
  }

  function clearAll() {
    setQuery("");
    setCategoryId(null);
    setDistrict(null);
    setRegion(null);
    setContactOnly(false);
    setSort("relevance");
    resetVisible();
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    resetVisible();
  }

  return (
    <>
      <form className="dir-search" onSubmit={onSubmit} role="search">
        <label className="sr-only" htmlFor="dir-category">Catégorie</label>
        <select
          id="dir-category"
          value={categoryId ?? ""}
          onChange={(e) => {
            setCategoryId(e.target.value === "" ? null : Number(e.target.value));
            resetVisible();
          }}
        >
          <option value="">Catégorie</option>
          {groupedCategories.map((g) => (
            <optgroup key={g.group} label={g.group}>
              {g.items.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({formatNumberFr(c.count)})
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <label className="sr-only" htmlFor="dir-keyword">Mot-clé</label>
        <input
          id="dir-keyword"
          type="text"
          name="keyword"
          autoComplete="off"
          placeholder="Ex : restaurant, clinique, pharmacie…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            resetVisible();
          }}
        />
        <button className="btn btn-yellow" type="submit" id="searchButton">
          Rechercher
        </button>
      </form>

      <div className="quick-chips" aria-label="Catégories populaires">
        {quickChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className={`quick-chip${categoryId === chip.id ? " is-active" : ""}`}
            aria-pressed={categoryId === chip.id}
            onClick={() => {
              setCategoryId((prev) => (prev === chip.id ? null : chip.id));
              resetVisible();
            }}
          >
            {chip.name}
          </button>
        ))}
      </div>

      <div className="dir-toolbar">
        <div className="dir-toolbar-row">
          <div className="field">
            <label htmlFor="dir-region">Région</label>
            <select
              id="dir-region"
              className="input"
              value={region ?? ""}
              onChange={(e) => {
                setRegion(e.target.value === "" ? null : e.target.value);
                resetVisible();
              }}
            >
              <option value="">Toutes les régions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="dir-district">Quartier / zone</label>
            <select
              id="dir-district"
              className="input"
              value={district ?? ""}
              onChange={(e) => {
                setDistrict(e.target.value === "" ? null : e.target.value);
                resetVisible();
              }}
            >
              <option value="">Tous les quartiers</option>
              {districts.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({formatNumberFr(d.count)})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="dir-sort">Trier par</label>
            <select
              id="dir-sort"
              className="input"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as BusinessSort);
                resetVisible();
              }}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <label className="contact-toggle">
            <input
              type="checkbox"
              checked={contactOnly}
              onChange={(e) => {
                setContactOnly(e.target.checked);
                resetVisible();
              }}
            />
            Contact direct uniquement
          </label>
          {hasActiveFilters ? (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearAll}>
              <i className="fi fi-x" aria-hidden="true" /> Tout effacer
            </button>
          ) : null}
        </div>
      </div>

      <p className="dir-count" aria-live="polite">
        {formatNumberFr(filtered.length)} Entreprises
        {region ? <span className="text-muted"> · Région : {region}</span> : null}
        {district ? <span className="text-muted"> · {district}</span> : null}
      </p>

      {filtered.length === 0 ? (
        <div className="form-card text-center">
          <h2>Aucune entreprise trouvée</h2>
          <p>Essayez un autre mot-clé, un autre quartier, ou parcourez une catégorie :</p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", justifyContent: "center", marginBottom: "1rem" }}>
            {categories.slice(0, 6).map((c) => (
              <Link key={c.id} className="quick-chip" href={`/categorie/${c.slug}`}>
                {c.name}
              </Link>
            ))}
          </p>
          <button type="button" className="btn btn-blue" onClick={clearAll}>
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <>
          <div>
            {visible.map((business) => {
              const phone = telHref(business.phone);
              const whatsapp = whatsappHref(business.whatsapp);
              return (
                <article className="biz-row" key={business.slug}>
                  <Link href={`/business/${business.slug}`} className="biz-row-media" aria-label={business.name}>
                    {business.image ? (
                      <Image src={business.image} alt={business.name} fill sizes="(min-width: 768px) 112px, 100vw" />
                    ) : (
                      <span className="biz-media-placeholder" aria-hidden="true">
                        <i className="fi fi-building" />
                      </span>
                    )}
                  </Link>
                  <div className="biz-row-body">
                    <h2 className="biz-row-title truncate">
                      <Link href={`/business/${business.slug}`}>{business.name}</Link>
                    </h2>
                    <div className="biz-row-meta">
                      <span className="meta-item">
                        <i className="fi fi-cash" aria-hidden="true" />
                        <Link className="cat-link" href={`/categorie/${business.categorySlug}`}>
                          {business.category}
                        </Link>
                      </span>
                      <span className="meta-item">
                        <i className="fi fi-map-pin" aria-hidden="true" />
                        <span className="truncate" style={{ maxWidth: 340 }}>{business.district}</span>
                      </span>
                      {business.rating !== null && business.reviewsCount >= 3 ? (
                        <span className="meta-item biz-row-rating">
                          <i className="fi fi-star-filled" aria-hidden="true" /> {formatRatingFr(business.rating)}
                          <span className="text-muted">({formatNumberFr(business.reviewsCount)} avis)</span>
                        </span>
                      ) : business.reviewsCount > 0 ? (
                        <span className="meta-item text-muted">{formatNumberFr(business.reviewsCount)} avis</span>
                      ) : null}
                    </div>
                    <div className="biz-actions">
                      {phone ? (
                        <a className="btn btn-outline-blue btn-sm biz-icon-btn" href={phone} aria-label={`Appeler ${business.name}`}>
                          <i className="fi fi-phone" aria-hidden="true" />
                        </a>
                      ) : null}
                      {whatsapp ? (
                        <a className="btn btn-green btn-sm biz-icon-btn" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${business.name}`}>
                          <i className="fi fi-whatsapp" aria-hidden="true" />
                        </a>
                      ) : null}
                      <Link className="btn btn-outline-yellow btn-sm" href={`/business/${business.slug}`}>
                        Voir la fiche <i className="fi fi-arrow-long-right" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {visibleCount < filtered.length ? (
            <div className="load-more-wrap">
              <button type="button" className="btn btn-outline-blue btn-lg" onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}>
                Voir plus d&apos;entreprises
              </button>
            </div>
          ) : null}
        </>
      )}
    </>
  );
}
