import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BusinessCard from "@/components/BusinessCard";
import ReviewForm from "@/components/ReviewForm";
import Stars from "@/components/Stars";
import { getCategorySlug, getRelatedBusinesses } from "@/lib/directory";
import { formatNumberFr, formatRatingFr, telHref, whatsappHref } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { getBusinessBySlug, getDataset, getReviewsByBusinessSlug } from "@/server/data";

export const dynamicParams = false;
export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { businesses } = await getDataset();
  return businesses.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const business = await getBusinessBySlug((await params).slug);
  if (!business) return {};
  return {
    title: `${business.name} | yellowdjibouti`,
    description: business.description.slice(0, 160),
  };
}

export default async function BusinessPage({ params }: PageProps) {
  const { slug } = await params;
  const dataset = await getDataset();
  const business = dataset.businesses.find((b) => b.slug === slug);
  if (!business) notFound();

  const related = getRelatedBusinesses(dataset, business, 3);
  const reviews = await getReviewsByBusinessSlug(business.slug);
  const canonical = `${SITE_URL}/business/${business.slug}`;
  const phone = telHref(business.phone);
  const whatsapp = whatsappHref(business.whatsapp);
  const directionsUrl = business.coords
    ? `https://www.google.com/maps/dir/?api=1&destination=${business.coords.lat},${business.coords.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${business.name} ${business.address}`)}`;
  const socialMeta: Record<string, { label: string; className: string; icon: string; style?: CSSProperties }> = {
    facebook: { label: "Facebook", className: "share-fb", icon: "fi fi-facebook" },
    instagram: { label: "Instagram", className: "", icon: "fi fi-instagram", style: { background: "#e1306c" } },
    linkedin: { label: "LinkedIn", className: "share-li", icon: "fi fi-linkedin" },
    x: { label: "X (Twitter)", className: "share-tw", icon: "fi fi-twitter" },
  };
  const socialEntries = business.socials ? Object.entries(business.socials).filter(([, url]) => url) : [];
  const localBusinessLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    description: business.description,
    url: canonical,
    ...(business.image ? { image: `${SITE_URL}${business.image}` } : {}),
    ...(business.phone ? { telephone: business.phone } : {}),
    ...(business.email ? { email: business.email } : {}),
    ...(business.website ? { url: business.website } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address,
      addressLocality: "Djibouti",
      addressCountry: "DJ",
    },
    ...(business.coords ? { geo: { "@type": "GeoCoordinates", latitude: business.coords.lat, longitude: business.coords.lng } } : {}),
    ...(socialEntries.length > 0 ? { sameAs: socialEntries.map(([, url]) => url) } : {}),
    ...(business.rating !== null && business.reviewsCount > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: business.rating, reviewCount: business.reviewsCount } }
      : {}),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: business.category,
        item: `${SITE_URL}/categorie/${getCategorySlug(business.category)}`,
      },
      { "@type": "ListItem", position: 3, name: business.name, item: canonical },
    ],
  };
  const shareLinks = [
    {
      label: "Partager sur Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}`,
      className: "share-fb",
      icon: "fi fi-facebook",
    },
    {
      label: "Partager sur Twitter",
      href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(canonical)}&text=${encodeURIComponent(business.name)}`,
      className: "share-tw",
      icon: "fi fi-twitter",
    },
    {
      label: "Partager sur LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonical)}`,
      className: "share-li",
      icon: "fi fi-linkedin",
    },
    {
      label: "Partager sur WhatsApp",
      href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${business.name} ${canonical}`)}`,
      className: "share-wa",
      icon: "fi fi-whatsapp",
    },
  ];

  return (
    <div className="container">
      <nav aria-label="Fil d'Ariane">
        <ol className="crumbs">
          <li>
            <Link href="/">Accueil</Link>
          </li>
          <li>
            <Link href={`/categorie/${getCategorySlug(business.category)}`}>{business.category}</Link>
          </li>
        </ol>
      </nav>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />

      <h1 className="detail-title">{business.name}</h1>

      <div className="share-row">
        {shareLinks.map((link) => (
          <a
            key={link.label}
            className={`share-btn ${link.className}`}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={link.label}
            title={link.label}
          >
            <i className={link.icon} aria-hidden="true" />
          </a>
        ))}
      </div>

      <div className="detail-tabs">
        <a href="#info">Info</a>
        <a href="#avis">Avis</a>
      </div>

      <div className="detail-grid">
        <div>
          <section id="info" aria-label="Informations">
            <h2 className="h4" style={{ fontSize: "1.3rem" }}>A Propos</h2>

            {business.rating !== null && business.reviewsCount > 0 ? (
              <ul className="rating-line">
                <li>
                  <i className="fi fi-star-filled" aria-hidden="true" style={{ color: "var(--star)" }} />{" "}
                  <b>{formatRatingFr(business.rating)}</b>{" "}
                  <span className="text-muted">({formatNumberFr(business.reviewsCount)} critiques)</span>
                </li>
              </ul>
            ) : null}

            {business.image ? (
              <div className="gallery-main">
                <Image src={business.image} alt={business.name} fill sizes="(min-width: 1024px) 800px, 100vw" priority />
              </div>
            ) : null}

            {business.gallery && business.gallery.length > 0 ? (
              <div className="gallery-thumbs" aria-label={`Photos de ${business.name}`}>
                {business.gallery.map((src) => (
                  <span className="gallery-thumb" key={src}>
                    <Image src={src} alt={`Photo de ${business.name}`} fill sizes="(min-width: 1024px) 260px, 33vw" />
                  </span>
                ))}
              </div>
            ) : null}

            <div className="desc-paras">
              {business.paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section id="avis" aria-label="Avis" style={{ marginTop: "2.5rem" }}>
            <h2 style={{ fontSize: "1.3rem" }}>Avis</h2>
            {business.reviewsCount > 0 && business.rating !== null ? (
              <>
                <div className="review-summary">
                  <div>
                    <div className="review-score">{formatRatingFr(business.rating)}<span style={{ fontSize: "1.1rem", color: "var(--muted)" }}>/5</span></div>
                    <Stars rating={business.rating} size="1.3rem" />
                    <div className="text-muted">{formatNumberFr(business.reviewsCount)} avis</div>
                  </div>
                  {business.reviewsCount === 1 ? (
                    <div className="review-bars">
                      {[5, 4, 3, 2, 1].map((star) => {
                        const pct = star === Math.round(business.rating ?? 0) ? 100 : 0;
                        return (
                          <div className="review-bar-row" key={star}>
                            <span className="bar-label">{star}</span>
                            <span className="review-bar">
                              <span className="review-bar-fill" style={{ display: "block", width: `${pct}%` }} />
                            </span>
                            <span className="text-muted">{pct}%</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              </>
            ) : (
              <p className="text-muted">Aucun avis pour le moment. Soyez le premier à laisser un avis !</p>
            )}
            <ReviewForm businessName={business.name} slug={business.slug} initialReviews={reviews} />
          </section>

          {related.length > 0 ? (
            <section aria-label="Entreprises similaires" style={{ marginTop: "2.5rem" }}>
              <h2 className="section-title" style={{ marginBottom: "1.2rem" }}>Entreprises similaires</h2>
              <div className="featured-viewport">
                <div className="featured-track">
                  {related.map((b) => (
                    <BusinessCard key={b.slug} business={b} />
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </div>

        <aside aria-label="Coordonnées">
          <div className="side-card">
            <div className="side-card-head">
              <div className="side-thumb">
                {business.image ? <Image src={business.image} alt="" fill sizes="64px" /> : null}
              </div>
              <div>
                <h2>{business.name}</h2>
                {business.rating !== null && business.reviewsCount > 0 ? (
                  <div className="text-muted" style={{ fontSize: "0.9rem" }}>
                    <i className="fi fi-star-filled" aria-hidden="true" style={{ color: "var(--star)" }} />{" "}
                    <b style={{ color: "var(--ink-strong)" }}>{formatRatingFr(business.rating)}</b> ({formatNumberFr(business.reviewsCount)} critiques)
                  </div>
                ) : null}
              </div>
            </div>

            <div className="side-card-body">
              <h3>Contacts :</h3>
              <ul className="contact-list">
                <li>
                  <i className="fi fi-map-pin" aria-hidden="true" />
                  <span>
                    <u>{business.address}</u>
                  </span>
                </li>
              </ul>

              <div className="contact-actions">
                {phone ? (
                  <a href={phone} className="btn btn-outline-blue">
                    <i className="fi fi-phone" aria-hidden="true" /> Appeler-Nous
                  </a>
                ) : null}
                {whatsapp ? (
                  <a href={whatsapp} className="btn btn-green" target="_blank" rel="noopener noreferrer">
                    <i className="fi fi-whatsapp" aria-hidden="true" /> WhatsApp
                  </a>
                ) : null}
                {business.email ? (
                  <a href={`mailto:${business.email}`} className="btn btn-outline-blue">
                    <i className="fi fi-mail" aria-hidden="true" /> Envoyer nous un email
                  </a>
                ) : null}
              </div>

              {business.hours && business.hours.length > 0 ? (
                <>
                  <h3 style={{ marginTop: "1.1rem" }}>Horaires</h3>
                  <ul className="hours-list">
                    {business.hours.map((line) => (
                      <li key={line}>
                        <i className="fi fi-clock" aria-hidden="true" style={{ color: "var(--blue)", marginInlineEnd: "0.45rem" }} />
                        {line}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}

              {socialEntries.length > 0 ? (
                <>
                  <h3 style={{ marginTop: "1.1rem" }}>Réseaux sociaux</h3>
                  <div className="share-row" style={{ marginBottom: "0.4rem" }}>
                    {socialEntries.map(([key, url]) => {
                      const meta = socialMeta[key];
                      if (!meta) return null;
                      return (
                        <a
                          key={key}
                          className={`share-btn ${meta.className}`}
                          style={meta.style}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${business.name} sur ${meta.label}`}
                          title={meta.label}
                        >
                          <i className={meta.icon} aria-hidden="true" />
                        </a>
                      );
                    })}
                  </div>
                </>
              ) : null}

              {business.website ? (
                <ul className="contact-list" style={{ marginBottom: 0 }}>
                  <li>
                    <i className="fi fi-globe" aria-hidden="true" />
                    <a href={business.website} target="_blank" rel="noopener noreferrer">
                      {business.website}
                    </a>
                  </li>
                </ul>
              ) : null}
            </div>
          </div>

          <p style={{ marginTop: "1rem", fontSize: "0.92rem" }}>
            <a
              href={`mailto:support@yellowdjibouti.com?subject=${encodeURIComponent(`Mise à jour de la fiche ${business.name}`)}`}
            >
              <i className="fi fi-edit" aria-hidden="true" /> Signaler une erreur ou mettre à jour cette fiche
            </a>
          </p>

          <div className="map-box" style={{ marginTop: "1.2rem" }}>
            <Image src="/assets/business/map-dj.png" alt="Carte de Djibouti" width={640} height={420} style={{ width: "100%", height: 210, objectFit: "cover" }} />
            <div className="map-center">
              {business.image ? (
                <span className="map-avatar">
                  <Image src={business.image} alt="" fill sizes="52px" />
                </span>
              ) : null}
              <a
                className="btn btn-blue btn-sm"
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Voir sur Google Maps
              </a>
            </div>
          </div>
          <div className="detail-actionbar" role="navigation" aria-label={`Contacter ${business.name}`}>
            {phone ? (
              <a className="btn btn-blue" href={phone}>
                <i className="fi fi-phone" aria-hidden="true" /> Appeler
              </a>
            ) : null}
            {whatsapp ? (
              <a className="btn btn-green" href={whatsapp} target="_blank" rel="noopener noreferrer">
                <i className="fi fi-whatsapp" aria-hidden="true" /> WhatsApp
              </a>
            ) : null}
            <a className="btn btn-outline-blue" href={directionsUrl} target="_blank" rel="noopener noreferrer">
              <i className="fi fi-map-pin" aria-hidden="true" /> Itinéraire
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
