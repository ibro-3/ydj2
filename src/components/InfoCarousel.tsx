"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

interface Slide {
  kicker: string;
  title: string;
  text: string;
  icon: string;
  gradient: string;
  ctaLabel: string;
  ctaHref: string;
}

const SLIDES: Slide[] = [
  {
    kicker: "Inscription gratuite",
    title: "Inscrivez votre entreprise",
    text: "Rejoignez le moteur de recherche locale des entreprises et services à Djibouti et augmentez votre visibilité en ligne — inscription rapide, sans engagement.",
    icon: "fi fi-plus",
    gradient: "linear-gradient(135deg,#b45309,#e6a700)",
    ctaLabel: "Ajouter mon business",
    ctaHref: "/tarif",
  },
  {
    kicker: "Forfaits",
    title: "Choisissez votre forfait",
    text: "Basique gratuit à vie, Business en tête des résultats, En Vedette sur la page d'accueil. Les forfaits supérieurs sont plus visibles et génèrent plus de trafic.",
    icon: "fi fi-cash",
    gradient: "linear-gradient(135deg,#00305b,#004289)",
    ctaLabel: "Voir les tarifs",
    ctaHref: "/tarif",
  },
  {
    kicker: "Contact direct",
    title: "Recevez des demandes qualifiées",
    text: "Vos clients vous contactent directement par WhatsApp, email, téléphone et réseaux sociaux — sans intermédiaire, sans commission.",
    icon: "fi fi-whatsapp",
    gradient: "linear-gradient(135deg,#065f46,#067647)",
    ctaLabel: "Commencer maintenant",
    ctaHref: "/welcome/inscription_annuaire/1",
  },
];

function Chevron({ dir }: { dir: -1 | 1 }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === -1 ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
    </svg>
  );
}

/**
 * Dark split-slide info carousel (MENFOP-pattern): sliding track,
 * hover/focus pause, prev/next + dots in one bottom cluster,
 * arrow-key dot navigation, reduced-motion respected.
 */
export default function InfoCarousel() {
  const [index, setIndex] = useState(0);
  const hoverRef = useRef(false);
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onEnter = () => { hoverRef.current = true; };
    const onLeave = () => { hoverRef.current = false; };
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onEnter);
    root.addEventListener("focusout", onLeave);
    const timer = window.setInterval(() => {
      if (hoverRef.current) return;
      setIndex((i) => (i + 1) % SLIDES.length);
    }, 5000);
    return () => {
      window.clearInterval(timer);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onEnter);
      root.removeEventListener("focusout", onLeave);
    };
  }, []);

  const go = (dir: -1 | 1) => setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);

  function onDotsKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    let next: number | null = null;
    if (event.key === "ArrowRight") next = (index + 1) % SLIDES.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + SLIDES.length) % SLIDES.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = SLIDES.length - 1;
    if (next === null) return;
    event.preventDefault();
    setIndex(next);
    const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button");
    buttons[next]?.focus();
  }

  return (
    <section className="info-carousel" ref={rootRef} aria-roledescription="carousel" aria-label="Ajouter votre entreprise sur Yellow Djibouti">
      <div className="info-viewport">
        <div className="info-track" style={{ transform: `translateX(-${index * 100}%)` }}>
          {SLIDES.map((slide, i) => (
            <div
              key={slide.title}
              className="info-slide"
              role="group"
              aria-roledescription="diapositive"
              aria-label={`${i + 1} sur ${SLIDES.length}`}
              aria-hidden={i !== index}
            >
              <div className="info-slide-icon" style={{ background: slide.gradient }} aria-hidden="true">
                <span className="info-slide-icon-inner">
                  <i className={slide.icon} />
                </span>
              </div>
              <div className="info-slide-body">
                <span className="info-slide-index" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="info-kicker">{slide.kicker}</p>
                <h2 className="info-slide-title">{slide.title}</h2>
                <p className="info-slide-text">{slide.text}</p>
                <Link href={slide.ctaHref} className="btn btn-yellow" tabIndex={i === index ? undefined : -1}>
                  {slide.ctaLabel} <i className="fi fi-arrow-long-right" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="info-progress" aria-hidden="true">
        <span key={index} className="info-progress-fill" />
      </div>

      <div className="info-controls">
        <button type="button" className="carousel-btn info-cluster-btn" aria-label="Diapositive précédente" onClick={() => go(-1)}>
          <Chevron dir={-1} />
        </button>
        <div className="info-dots" role="tablist" aria-label="Choisir une diapositive" onKeyDown={onDotsKeyDown}>
          {SLIDES.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Diapositive ${i + 1} : ${slide.title}`}
              tabIndex={i === index ? 0 : -1}
              className={`info-dot${i === index ? " is-active" : ""}`}
              onClick={() => setIndex(i)}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
        <button type="button" className="carousel-btn info-cluster-btn" aria-label="Diapositive suivante" onClick={() => go(1)}>
          <Chevron dir={1} />
        </button>
      </div>
    </section>
  );
}
