import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BusinessCard from "@/components/BusinessCard";
import FeaturedCarousel from "@/components/FeaturedCarousel";
import HomeHero from "@/components/HomeHero";
import PlusCategories from "@/components/PlusCategories";
import {
  getActiveCategories,
  getAllBusinesses,
  getCategorySlug,
  getFeaturedBusinesses,
  getHomeCategories,
  getOtherCategories,
  getRecentBusinesses,
  getTopDistricts,
} from "@/lib/data";
import { formatNumberFr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Moteur de recherche local pour entreprises et services à Djibouti | yellowdjibouti",
};

export default function HomePage() {
  const homeCategories = getHomeCategories();
  const otherCategories = getOtherCategories();
  const featured = getFeaturedBusinesses(8);
  const recent = getRecentBusinesses();

  const businessCount = getAllBusinesses().length;
  const activeCategoryCount = getActiveCategories().length;

  return (
    <>
      <HomeHero districts={getTopDistricts(12)} />

      <section className="container" aria-label="Yellow Djibouti en chiffres">
        <div className="stats-strip">
          <div>
            <strong>{formatNumberFr(businessCount)}</strong>
            entreprises référencées
          </div>
          <div>
            <strong>{formatNumberFr(activeCategoryCount)}</strong>
            catégories actives
          </div>
          <div>
            <strong>Contact direct</strong>
            WhatsApp, téléphone &amp; email
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container" aria-label="Catégories populaires">
        <h2 className="sr-only">Catégories populaires</h2>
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
      </section>

      {/* Featured businesses */}
      <section className="container section" aria-label="Entreprises en vedette">
        <div className="section-head">
          <h2 className="section-title">Entreprises en Vedette</h2>
          <Link href="/annuaire" className="btn btn-outline-yellow btn-sm hide-on-xs">
            Tous consulter <i className="fi fi-arrow-long-right" aria-hidden="true" />
          </Link>
        </div>
        <FeaturedCarousel>
          {featured.map((business) => (
            <BusinessCard key={business.slug} business={business} />
          ))}
        </FeaturedCarousel>
      </section>

      {/* Call to action */}
      <section className="container" aria-label="Inscrivez gratuitement votre entreprise">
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
        <div style={{ height: "2.5rem" }} />
      </section>

      {/* Banner + recently registered */}
      <section className="container section" style={{ paddingTop: 0 }} aria-label="Récemment inscrits">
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
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
