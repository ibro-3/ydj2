export interface Plan {
  id: number;
  name: string;
  price: string;
  period: string;
  icon: string;
  photos: number;
  cta: string;
  /** Visibility differentiator (the source lists identical features per plan). */
  visibility: string;
}

const BASE_FEATURES = [
  "Description HTML",
  "Afficher le logo de l'entreprise",
  "Adresse du site web",
  "Adresse de l'entreprise",
  "Carte",
  "Réseaux sociaux",
  "Téléphone",
];

const TAIL_FEATURES = ["Pièces jointes", "Heures d'ouverture", "Avis", "Annonces"];

export const PLANS: Plan[] = [
  {
    id: 1,
    name: "Basique",
    price: "Gratuit",
    period: "/à vie",
    icon: "/assets/pricing/icon-1.svg",
    photos: 5,
    cta: "Choisir le plan",
    visibility: "Fiche complète dans le moteur de recherche",
  },
  {
    id: 2,
    name: "Business",
    price: "10 000 fdj",
    period: "/an",
    icon: "/assets/pricing/icon-3.svg",
    photos: 10,
    cta: "Essayer gratuitement",
    visibility: "En tête des résultats de recherche",
  },
  {
    id: 3,
    name: "En Vedette",
    price: "5 000 fdj",
    period: "/mois",
    icon: "/assets/pricing/icon-4.svg",
    photos: 10,
    cta: "Essayer gratuitement",
    visibility: "En vedette sur la page d'accueil + article sponsorisé",
  },
];

export function getPlanFeatures(plan: Plan): string[] {
  const visibilityFeatures =
    plan.id === 3
      ? ["Entreprises en vedette", "En tete de la liste", "Article Sponsorisés"]
      : plan.id === 2
        ? ["En tete de la liste"]
        : [];
  return [...visibilityFeatures, ...BASE_FEATURES, `${plan.photos} photos`, ...TAIL_FEATURES];
}

export function getPlanById(id: number): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}
