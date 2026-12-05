"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { filterBusinesses } from "@/lib/search";
import type { SlimBusiness } from "@/lib/types";

interface CategoryOption {
  id: number;
  name: string;
  count: number;
}

interface DirectoryExplorerProps {
  businesses: SlimBusiness[];
  categories: CategoryOption[];
  initialQuery?: string;
  initialCategoryId?: number | null;
}

const PAGE_SIZE = 20;

/** Directory search/filter/list with "Voir plus d'entreprises" pagination. */
export default function DirectoryExplorer({ businesses, categories, initialQuery = "", initialCategoryId = null }: DirectoryExplorerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [categoryId, setCategoryId] = useState<number | null>(initialCategoryId);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const filtered = useMemo(
    () => filterBusinesses(businesses, { query, categoryId }),
    [businesses, query, categoryId],
  );
  const visible = filtered.slice(0, visibleCount);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setVisibleCount(PAGE_SIZE);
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
            setVisibleCount(PAGE_SIZE);
          }}
        >
          <option value="">Catégorie</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.count})
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="dir-keyword">Mot-clé</label>
        <input
          id="dir-keyword"
          type="text"
          name="keyword"
          placeholder="Rechercher une entreprise…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
        />
        <button className="btn btn-yellow" type="submit" id="searchButton">
          Rechercher
        </button>
      </form>

      <p className="dir-count" aria-live="polite">
        {filtered.length} Entreprises
      </p>

      {filtered.length === 0 ? (
        <div className="form-card text-center">
          <h2>Aucune entreprise trouvée</h2>
          <p>Essayez un autre mot-clé ou une autre catégorie.</p>
          <button
            type="button"
            className="btn btn-blue"
            onClick={() => {
              setQuery("");
              setCategoryId(null);
              setVisibleCount(PAGE_SIZE);
            }}
          >
            Réinitialiser les filtres
          </button>
        </div>
      ) : (
        <>
          <div>
            {visible.map((business) => (
              <article className="biz-row" key={business.slug}>
                <Link
                  href={`/business/${business.slug}`}
                  className="biz-row-media"
                  aria-label={`${business.name}`}
                >
                  {business.image ? (
                    <Image src={business.image} alt={business.name} fill sizes="(min-width: 768px) 210px, 100vw" />
                  ) : null}
                </Link>
                <div className="biz-row-body">
                  <h2 className="biz-row-title truncate">
                    <Link href={`/business/${business.slug}`}>{business.name}</Link>
                  </h2>
                  <p className="biz-row-desc clamp-2">{business.descriptionExcerpt}</p>
                  <div className="biz-row-meta">
                    <span className="meta-item">
                      <i className="fi fi-cash" aria-hidden="true" />
                      {business.categoryId !== null ? (
                        <Link className="cat-link" href={`/annuaire?category=${business.categoryId}`}>
                          {business.category}
                        </Link>
                      ) : (
                        business.category
                      )}
                    </span>
                    <span className="meta-item">
                      <i className="fi fi-map-pin" aria-hidden="true" />
                      <span className="truncate" style={{ maxWidth: 340 }}>{business.address}</span>
                    </span>
                    {business.rating ? (
                      <span className="meta-item biz-row-rating">
                        <i className="fi fi-star-filled" aria-hidden="true" /> {business.rating}
                        <span className="text-muted">({business.reviewsCount} avis)</span>
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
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
