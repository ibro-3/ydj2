import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "A Propos | yellowdjibouti",
  description: "Yellow Djibouti est une plateforme de recherche B2B et B2C pour les entreprises et les services professionnels à Djibouti.",
};

const VALUES = [
  {
    icon: "fi fi-grid",
    title: "Simple",
    text: "Naviguez facilement et partagez vos découvertes d'un simple clic.",
  },
  {
    icon: "fi fi-gift",
    title: "Gratuit",
    text: "Accédez à toutes nos fonctionnalités sans aucun frais.",
  },
  {
    icon: "fi fi-security",
    title: "Confiance",
    text: "Chaque organisation est vérifiée à 100% avant d'être répertoriée dans notre moteur de recherche.",
  },
  {
    icon: "fi fi-code",
    title: "Innovation",
    text: "Nous nous engageons à améliorer constamment notre plateforme pour une expérience utilisateur optimale.",
  },
];

const CHECKLIST = [
  "Large choix de catégories de services",
  "Facilité de recherche et de comparaison",
  "Avis et évaluations pour vous aider à choisir",
  "Lisez les ressources sur notre blog",
  "Contact direct par email, téléphone et réseaux sociaux",
];

export default function AproposPage() {
  return (
    <div className="container">
      <div className="page-hero">
        <h1>Explorez les entreprises et services à Djibouti</h1>
        <p style={{ maxWidth: 760, marginInline: "auto" }}>
          Yellow Djibouti est une plateforme de recherche B2B et B2C pour les entreprises et les services
          professionnels à Djibouti.
        </p>
      </div>

      <h2 style={{ fontSize: "1.5rem" }}>Nos valeurs</h2>
      <p>
        Explorez et trouvez facilement les entreprises privées, les services professionnels et les
        organisations dont vous avez besoin à Djibouti.
      </p>

      <div className="values-grid">
        {VALUES.map((value) => (
          <div className="form-card value-card" key={value.title}>
            <span className="cat-icon-circle" aria-hidden="true">
              <i className={value.icon} />
            </span>
            <h3>{value.title}</h3>
            <p style={{ margin: 0 }}>{value.text}</p>
          </div>
        ))}
      </div>

      <div className="about-grid">
        <Image
          src="/assets/about/01.jpg"
          alt="Yellow Djibouti — moteur de recherche des entreprises"
          width={800}
          height={800}
          style={{ width: "100%", height: "auto" }}
        />
        <div>
          <h2 style={{ fontSize: "1.6rem" }}>Experience sur la plateforme !</h2>
          <p>Naviguez sur la plateforme librement sans frais ni besoin de créer un compte.</p>
          <ul className="check-list">
            {CHECKLIST.map((item) => (
              <li key={item}>
                <i className="fi fi-check" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/annuaire" className="btn btn-blue btn-lg">
            Voir le moteur de recherche
          </Link>
        </div>
      </div>
    </div>
  );
}
