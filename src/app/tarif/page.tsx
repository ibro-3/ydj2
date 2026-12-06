import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PLANS, getPlanFeatures } from "@/lib/plans";

export const metadata: Metadata = {
  title: "Tarifs — Ajouter Mon Business | yellowdjibouti",
  description:
    "Inscrivez gratuitement votre entreprise sur Yellow Djibouti. Forfaits Basique (gratuit), Business (10 000 FDJ/an) et En Vedette (5 000 FDJ/mois).",
};

const WHY = [
  {
    icon: "fi fi-award",
    title: "Reference",
    text: "Notre plateforme est reconnue comme le choix numéro un pour trouver rapidement et facilement les entreprises et services dont vous avez besoin.",
  },
  {
    icon: "fi fi-cash",
    title: "Prix compétitifs",
    text: "Nos tarifs sont compétitifs et transparents, offrant un excellent rapport qualité-prix pour tous nos services.",
  },
  {
    icon: "fi fi-clock",
    title: "Support 24/7",
    text: "Notre équipe de support est disponible jour et nuit pour répondre à vos questions et résoudre vos problèmes efficacement.",
  },
];

const STEPS = [
  {
    title: "Inscrivez votre entreprise",
    text: "Cliquez sur le bouton Ajouter Mon business.",
  },
  {
    title: "Choisissez votre forfait",
    text: "Découvrez nos différents forfaits adaptés à vos besoins. Sélectionnez celui qui vous convient le mieux.",
  },
  {
    title: "Finalisez votre inscription et paiement",
    text: "Terminez votre inscription en fournissant les informations de votre structure. Paiement par cash, WAFI ou Dmoney. Commencez à profiter des avantages de notre plateforme dès maintenant.",
  },
];

export default function TarifPage() {
  return (
    <div className="container">
      <div className="page-hero">
        <h1>Sélectionnez le forfait qui vous convient !</h1>
        <p style={{ maxWidth: 820, marginInline: "auto" }}>
          Les forfaits supérieurs sont plus visibles sur notre plateforme, ils génèrent donc plus de trafic de
          visiteurs en ligne dans les emplacements que vous desservez !
        </p>
      </div>

      <h2 className="section-title" style={{ marginTop: "1rem" }}>Choisissez votre plan</h2>
      <div className="pricing-grid">
        {PLANS.map((plan) => (
          <article className="plan-card" key={plan.id}>
            <Image src={plan.icon} alt="" width={54} height={54} className="plan-icon" />
            <h3 className="plan-name">{plan.name}</h3>
            <p className="plan-price">
              {plan.price} <span>{plan.period}</span>
            </p>
            <p className="text-muted" style={{ marginTop: "-0.6rem", marginBottom: "1.1rem", fontWeight: 600 }}>
              {plan.visibility}
            </p>
            <ul className="plan-features">
              {getPlanFeatures(plan).map((feature) => (
                <li key={feature}>
                  <i className="fi fi-check" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link href={`/welcome/inscription_annuaire/${plan.id}`} className="btn btn-yellow btn-block">
              {plan.cta}
            </Link>
          </article>
        ))}
      </div>

      <h2 className="section-title">Pourquoi nous choisir ?</h2>
      <div className="values-grid values-grid-3">
        {WHY.map((item) => (
          <div className="form-card value-card" key={item.title}>
            <span className="cat-icon-circle" aria-hidden="true">
              <i className={item.icon} />
            </span>
            <h3>{item.title}</h3>
            <p style={{ margin: 0 }}>{item.text}</p>
          </div>
        ))}
      </div>

      <div className="about-grid" style={{ marginTop: 0 }}>
        <Image
          src="/assets/pricing/how-it-work.jpeg"
          alt="Comment ça marche"
          width={700}
          height={700}
          style={{ width: "100%", height: "auto", borderRadius: "0.5rem" }}
        />
        <div>
          <h2 className="section-title">Comment ça marche</h2>
          <div className="steps-grid" style={{ gridTemplateColumns: "1fr", margin: "1.2rem 0 0" }}>
            {STEPS.map((step, i) => (
              <div className="form-card step-card" key={step.title} style={{ textAlign: "left", display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                <span className="step-num" style={{ margin: 0, flex: "none" }}>{i + 1}</span>
                <div>
                  <h3 style={{ marginBottom: "0.3rem" }}>{step.title}</h3>
                  <p style={{ margin: 0 }}>{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="form-card text-center" style={{ marginBottom: "3rem", background: "var(--yellow-pale)" }}>
        <h2>Decouvrez yellowdjibouti ici</h2>
        <p style={{ maxWidth: 640, marginInline: "auto" }}>
          Vous recherchez un moyen simple et efficace de vous faire connaître et de développer votre activité ?
          Ne cherchez plus, le Moteur de recherche 2.0 est fait pour vous !
        </p>
        <Link href="/annuaire" className="btn btn-blue btn-lg">
          Voir le moteur de recherche
        </Link>
      </div>
    </div>
  );
}
