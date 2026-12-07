import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BusinessCard from "@/components/BusinessCard";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import HomeHero from "@/components/HomeHero";
import PlusCategories from "@/components/PlusCategories";
import Reveal from "@/components/Reveal";
import {
  getActiveCategories,
  getCategorySlug,
  getFeaturedBusinesses,
  getHomeCategories,
  getOtherCategories,
  getRecentBusinesses,
} from "@/lib/directory";
import { formatNumberFr, formatRatingFr } from "@/lib/format";
import { getDataset } from "@/server/data";

export const metadata: Metadata = {
  title: "Moteur de recherche local pour entreprises et services à Djibouti | yellowdjibouti",
};

// ISR: homepage content comes from MySQL; refresh hourly without a rebuild.
export const revalidate = 3600;

export default async function HomePage() {
  const dataset = await getDataset();
  const homeCategories = getHomeCategories(dataset.categories);
  const otherCategories = getOtherCategories(dataset.categories);
  const featured = getFeaturedBusinesses(dataset.businesses, 8);
  const recent = getRecentBusinesses(dataset.businesses);

  const businessCount = dataset.businesses.length;
  const activeCategoryCount = getActiveCategories(dataset).length;

  return (
    <>
      <HomeHero stats={{ businesses: businessCount, categories: activeCategoryCount }} />

      {/* Categories */}
      <section className="container section" aria-label="Catégories populaires">
        <Reveal>
          <div className="section-head-center">
            <p className="section-eyebrow">Parcourir le moteur de recherche</p>
            <h2>Catégories populaires</h2>
            <p className="section-sub">
              Restaurants, hôtels, cliniques, banques et services B2B — trouvez une entreprise de confiance, par catégorie.
            </p>
          </div>
          <div className="category-grid">
            {homeCategories.map((category) => (
              <Link key={category.id} href={`/categorie/${getCategorySlug(category.name)}`} className="cat-tile">
                <span className="cat-icon-circle">
                  {category.icon ? (
                    <Image src={category.icon} alt="" width={24} height={24} />
                  ) : (
                    <i className="fi fi-list" aria-hidden="true" />
                  )}
                </span>
                <span className="cat-tile-title">{category.name}</span>
              </Link>
            ))}
            <PlusCategories categories={otherCategories} />
          </div>
        </Reveal>
      </section>

      {/* Featured businesses */}
      <section className="container section" aria-label="Entreprises en vedette" style={{ paddingTop: 0 }}>
        <Reveal>
          <div className="section-head-center">
            <p className="section-eyebrow">Sélection Yellow Djibouti</p>
            <h2>Entreprises en Vedette</h2>
            <p className="section-sub">Des entreprises joignables directement, avec avis et coordonnées vérifiées sur leur fiche.</p>
            <p style={{ marginTop: "1rem" }}>
              <Link href="/annuaire" className="btn btn-outline-yellow btn-sm">
                Tous consulter <i className="fi fi-arrow-long-right" aria-hidden="true" />
              </Link>
            </p>
          </div>
          <FeaturedCarousel>
            {featured.map((business) => (
              <BusinessCard key={business.slug} business={business} />
            ))}
          </FeaturedCarousel>
        </Reveal>
      </section>

      {/* Call to action — original neumorphic CTA card */}
      <section className="container" aria-label="Inscrivez gratuitement votre entreprise">
        <Reveal>
          <div className="cta-card">
            <div className="cta-copy">
              <div>
                <h2 className="cta-title">Inscrivez gratuitement votre entreprise</h2>
                <p>
                  Rejoignez le moteur No 1 de recherche locale des entreprises et services à Djibouti.
                  Augmentez votre visibilité en ligne.
                </p>
                <ul className="cta-list">
                  <li>
                    <i className="fi fi-check" aria-hidden="true" /> Inscription rapide
                  </li>
                  <li>
                    <i className="fi fi-check" aria-hidden="true" /> Visibilité, trafic, clients
                  </li>
                  <li>
                    <i className="fi fi-check" aria-hidden="true" /> Leads qualifiés
                  </li>
                  <li>
                    <i className="fi fi-check" aria-hidden="true" />
                    Contact direct par WhatsApp, Email, Téléphone et Réseaux sociaux
                  </li>
                </ul>
                <Link href="/tarif" className="btn btn-bright btn-lg">
                  <i className="fi fi-plus" aria-hidden="true" /> Ajouter Mon Business
                </Link>
              </div>
            </div>
            <div className="cta-media">
              <Image
                src="/assets/background/cta-gb-5.jpeg"
                alt=""
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </div>
        </Reveal>
        <div style={{ height: "2.5rem" }} />
      </section>

      {/* Banner + recently registered */}
      <section className="container section" aria-label="Récemment inscrits">
        <Reveal>
          <div className="split-band">
            <Link href="/tarif" className="accent-card">
              <h2>
                Ils l&apos;ont fait,<span>&nbsp;et vous ?</span>
              </h2>
              <p>Commencez par enregistrer votre business dès maintenant !</p>
              <Image
                src="/assets/business/new-2.jpeg"
                alt="Entreprises inscrites sur Yellow Djibouti"
                width={400}
                height={333}
                style={{ width: "70%", height: "auto" }}
              />
            </Link>

            <div>
              <div className="section-head">
                <h2 className="section-title section-title-blue">Récemment inscrits</h2>
              </div>
              <div className="recent-grid">
                {recent.map((business) => (
                  <article className="recent-item" key={business.slug}>
                    <div className="recent-thumb">
                      {business.image ? (
                        <Image src={business.image} alt={business.name} fill sizes="85px" />
                      ) : null}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h3 className="truncate">
                        <Link href={`/business/${business.slug}`}>{business.name}</Link>
                      </h3>
                      <div className="recent-addr">
                        <i className="fi fi-map-pin" aria-hidden="true" />
                        <span className="truncate">{business.address}</span>
                      </div>
                      <div className="recent-addr">
                        <i className="fi fi-star-filled" aria-hidden="true" style={{ color: "var(--star)" }} />
                        <span>
                          {formatRatingFr(business.rating ?? 0)}{" "}
                          <span className="text-muted">({formatNumberFr(business.reviewsCount)} avis)</span>
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
