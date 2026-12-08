// Pure data/logic ports from src/lib/{directory,taxonomy,regions,format,plans}.ts
// for the static generator. Behavior must match the Next.js source exactly.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { normalizeText } from "../../assets/js/directory-core.mjs";

export { normalizeText, filterBusinesses } from "../../assets/js/directory-core.mjs";

export const SITE_URL = "https://yellowdjibouti.com";
export const SITE_NAME = "yellowdjibouti";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

/** Dataset (135 businesses / 65 categories / 7 posts) from the seed snapshot. */
export function loadDataset(file = path.join(ROOT, "db", "seed-data.json")) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/* ---------------- taxonomy (src/lib/taxonomy.ts) ---------------- */

export const CATEGORY_GROUPS = {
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

const groupByCategoryName = new Map();
for (const [group, names] of Object.entries(CATEGORY_GROUPS)) {
  for (const name of names) groupByCategoryName.set(name, group);
}

export function getCategoryGroup(categoryName) {
  return groupByCategoryName.get(categoryName) ?? "Autres services";
}

/** URL-safe French slug: "Hôtel" -> "hotel", "Écoles privées" -> "ecoles-privees". */
export function slugifyFr(value) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " et ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ---------------- regions (src/lib/regions.ts) ---------------- */

/** The six regions of Djibouti, as on the original annuaire's city list. */
export const REGIONS = ["Djibouti", "Arta", "Ali Sabieh", "Dikhil", "Obock", "Tadjourah"];

const REGION_KEYWORDS = {
  Arta: ["arta"],
  "Ali Sabieh": ["ali sabieh", "ali-sabieh"],
  Dikhil: ["dikhil", "dickil"],
  Obock: ["obock", "oblock"],
  Tadjourah: ["tadjourah", "tadjoura"],
};

/**
 * Derive a business's region from its address/district text.
 * Non-capital regions are checked first (their addresses also contain
 * "Djibouti"); anything else falls back to the capital region.
 */
export function getBusinessRegion(input) {
  const haystack = normalizeText(`${input.district ?? ""} ${input.address}`);
  for (const [region, keywords] of Object.entries(REGION_KEYWORDS)) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return region;
  }
  return "Djibouti";
}

export function isRegionName(value) {
  return REGIONS.includes(value);
}

/* ---------------- format (src/lib/format.ts) ---------------- */

/** Locale-aware French formatting (Intl over hardcoded formats). */
export function formatDateFr(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatNumberFr(value) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatRatingFr(value) {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}

/** Normalize a harvested Djibouti phone ("00253…", "+(253) …", "77 00 00 00") to digits with country code. */
export function normalizeDjiboutiPhone(phone) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 8) digits = `253${digits}`;
  return digits.length >= 8 ? digits : null;
}

export function telHref(phone) {
  const digits = normalizeDjiboutiPhone(phone);
  return digits ? `tel:+${digits}` : null;
}

export function whatsappHref(whatsapp) {
  const digits = normalizeDjiboutiPhone(whatsapp);
  if (!digits) return null;
  const text = encodeURIComponent("Bonjour, je vous contacte depuis Yellow Djibouti.");
  return `https://wa.me/${digits}?text=${text}`;
}

/* ---------------- directory (src/lib/directory.ts) ---------------- */

/** First meaningful address segment (quartier/area). */
export function deriveDistrict(address) {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  const skip = new Set(["djibouti", "djibouti ville", "djibouti-ville", "ville de djibouti"]);
  const rest = parts.filter((p) => !skip.has(p.toLowerCase()));
  return (rest[0] ?? parts[0] ?? "Djibouti").slice(0, 48);
}

export function getBusinessDistrict(business) {
  return business.district?.trim() ? business.district : deriveDistrict(business.address);
}

/** Minimal client-safe shape for the directory explorer. */
export function toSlimBusiness(business, categoryId = null) {
  return {
    slug: business.slug,
    name: business.name,
    category: business.category,
    categoryId: categoryId ?? business.categoryId ?? null,
    address: business.address,
    descriptionExcerpt:
      business.description.length > 240
        ? `${business.description.slice(0, 240).trimEnd()}…`
        : business.description,
    image: business.image,
    rating: business.rating,
    reviewsCount: business.reviewsCount,
    phone: business.phone,
    whatsapp: business.whatsapp,
    district: getBusinessDistrict(business),
    region: getBusinessRegion(business),
    categorySlug: slugifyFr(business.category),
  };
}

export function getCategoryIdByName(categories, name) {
  return categories.find((c) => c.name === name)?.id ?? null;
}

/** A business's category id: FK column first, then lookup by (harvested) name. */
export function businessCategoryId(categories, business) {
  return business.categoryId ?? getCategoryIdByName(categories, business.category);
}

export function countByCategoryId(dataset, categoryId) {
  return dataset.businesses.filter(
    (b) => businessCategoryId(dataset.categories, b) === categoryId,
  ).length;
}

/** Categories that actually have businesses (the other 24 are hidden from selectors). */
export function getActiveCategories(dataset) {
  return dataset.categories.filter((c) => countByCategoryId(dataset, c.id) > 0);
}

export function getRelatedBusinesses(dataset, business, count = 3) {
  const categoryId = businessCategoryId(dataset.categories, business);
  if (categoryId === null) return [];
  return dataset.businesses
    .filter(
      (b) => b.slug !== business.slug && businessCategoryId(dataset.categories, b) === categoryId,
    )
    .slice(0, count);
}

// Homepage category tiles, in the same order as the source site.
export const HOME_CATEGORY_NAMES = [
  "Hôtel",
  "Informatique et bureautique",
  "Banque",
  "E-commerce et services en ligne",
  "Communication et Marketing",
];

export function getHomeCategories(categories) {
  const byName = new Map(categories.map((c) => [c.name, c]));
  return HOME_CATEGORY_NAMES.map((name) => byName.get(name)).filter(Boolean);
}

export function getOtherCategories(categories) {
  const homeIds = new Set(getHomeCategories(categories).map((c) => c.id));
  return categories.filter((c) => !homeIds.has(c.id));
}

/**
 * Featured carousel: honestly scored by contactability and ratings
 * (WhatsApp, phone, website, rating ≥4, ≥3 reviews) instead of raw
 * directory order, ties broken by original listing order.
 */
export function getFeaturedBusinesses(businesses, count = 8) {
  const scored = businesses.map((business, index) => {
    let score = 0;
    if (business.whatsapp) score += 3;
    if (business.phone) score += 1;
    if (business.website) score += 1;
    if (business.rating !== null && business.rating >= 4) score += 2;
    if (business.reviewsCount >= 3) score += 1;
    return { business, index, score };
  });
  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, count)
    .map((entry) => entry.business);
}

export function getCategorySlug(categoryName) {
  return slugifyFr(categoryName);
}

export function getCategoryBySlug(categories, slug) {
  return categories.find((c) => slugifyFr(c.name) === slug);
}

export function getDistrictCounts(businesses) {
  const counts = new Map();
  for (const business of businesses) {
    const district = getBusinessDistrict(business);
    counts.set(district, (counts.get(district) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));
}

export function getTopDistricts(businesses, count = 8) {
  return getDistrictCounts(businesses).slice(0, count);
}

export function getCategoryStats(dataset, categoryId) {
  const list = dataset.businesses.filter(
    (b) => businessCategoryId(dataset.categories, b) === categoryId,
  );
  const counts = new Map();
  for (const business of list) {
    const district = getBusinessDistrict(business);
    counts.set(district, (counts.get(district) ?? 0) + 1);
  }
  const topDistricts = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([name]) => name);
  return { count: list.length, topDistricts };
}

const RECENT_SLUGS = ["exena-fxena", "doctomeet", "tasty-crousty", "goat-wellness"];

/** "Récemment inscrits" list from the source homepage, with a safe fallback. */
export function getRecentBusinesses(businesses) {
  const bySlug = new Map(businesses.map((b) => [b.slug, b]));
  const recent = RECENT_SLUGS.map((slug) => bySlug.get(slug)).filter(Boolean);
  return recent.length === RECENT_SLUGS.length ? recent : businesses.slice(-4);
}

/* ---------------- plans (src/lib/plans.ts) ---------------- */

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

export const PLANS = [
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

export function getPlanFeatures(plan) {
  const visibilityFeatures =
    plan.id === 3
      ? ["Entreprises en vedette", "En tete de la liste", "Article Sponsorisés"]
      : plan.id === 2
        ? ["En tete de la liste"]
        : [];
  return [...visibilityFeatures, ...BASE_FEATURES, `${plan.photos} photos`, ...TAIL_FEATURES];
}

export function getPlanById(id) {
  return PLANS.find((p) => p.id === id);
}
