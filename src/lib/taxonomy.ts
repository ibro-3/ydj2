/**
 * Category taxonomy: the source annuaire lists 65 flat categories
 * (24 of them empty). On this branch they are grouped into 12 practical
 * groups for filtered selects, landing pages, and SEO category URLs.
 */
export const CATEGORY_GROUPS: Record<string, string[]> = {
  "Santé": ["Clinique", "Dentiste", "Hopital", "Pharmacie"],
  "Alimentation & restauration": ["Restaurant", "Pâtisserie", "Poissonnerie"],
  "Hôtellerie, tourisme & loisirs": [
    "Hôtel",
    "Agence de voyage & Tourisme",
    "Campement touristique",
    "Cinema",
    "Loisirs",
    "Sport & Fitness",
    "Salle Conference",
  ],
  "Commerce": [
    "E-commerce et services en ligne",
    "Hypermarchés",
    "Librairie",
    "Quincaillerie",
    "Vêtement & Accessoires Modes",
    "Cadeaux, artisanat et décoration",
    "Parfumerie",
    "Couture",
    "Enfant",
  ],
  "Services aux entreprises": [
    "Cabinet de Conseils",
    "Cabinet juridique",
    "Communication et Marketing",
    "Informatique et bureautique",
    "Fournitures et équipements de bureau",
    "Imprimerie et édition",
    "Espaces de coworking",
    "Société de Nettoyage et désinfection",
    "Agence de Sécurité",
    "Assurance",
    "Banque",
    "Transferts de Monnaie et Changes",
    "Blanchisserie et Pressing",
    "Société de Transport et logistique",
    "Societés Maritimes & Portuaires",
  ],
  "Auto & mobilité": [
    "Concessionnaires automobiles",
    "Garages de réparation d'auto",
    "Pieces détachees",
    "Stations-service",
  ],
  "BTP, immobilier & artisanat": [
    "Entreprise de Construction",
    "Architecture",
    "immobiliers",
    "Menuiserie",
    "Meubles et décoration",
    "Plomberie",
  ],
  "Éducation & formation": ["Ecoles et Universités Privées", "Centre de Formation", "Auto-Ecole"],
  "Beauté & bien-être": ["Salon de beauté(Spa & Massage)", "Hygiène et soins personnels", "Barbershop"],
  "Public, médias & associations": ["Ambassades", "Organisation internationale", "Association", "Médias", "Magazine"],
  "Énergie, industrie & agriculture": [
    "Hydrocarbures",
    "Société de production des energies",
    "Electronique",
    "Agriculteur & Petit Fermier",
    "Dépannage et Réparation",
  ],
  "Autres services": ["_Autres"],
};

export const CATEGORY_GROUP_ORDER = Object.keys(CATEGORY_GROUPS);

const groupByCategoryName = new Map<string, string>();
for (const [group, names] of Object.entries(CATEGORY_GROUPS)) {
  for (const name of names) groupByCategoryName.set(name, group);
}

export function getCategoryGroup(categoryName: string): string {
  return groupByCategoryName.get(categoryName) ?? "Autres services";
}

/** URL-safe French slug: "Hôtel" -> "hotel", "Écoles privées" -> "ecoles-privees". */
export function slugifyFr(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " et ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
