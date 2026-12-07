import { getBusinessRegion } from "./regions";
import { slugifyFr } from "./taxonomy";
import type { BlogPost, Business, Category, SlimBusiness } from "./types";

/**
 * Pure directory computations over an in-memory dataset.
 *
 * The dataset itself now comes from MySQL (`src/server/data.ts`); everything
 * here is synchronous and side-effect free so it can be unit-tested and used
 * from both server and client components. Behavior matches the former
 * JSON-backed `src/lib/data.ts` exactly.
 */
export interface Dataset {
  businesses: Business[];
  categories: Category[];
  posts: BlogPost[];
}

/** First meaningful address segment (quartier/area). */
export function deriveDistrict(address: string): string {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  const skip = new Set(["djibouti", "djibouti ville", "djibouti-ville", "ville de djibouti"]);
  const rest = parts.filter((p) => !skip.has(p.toLowerCase()));
  return (rest[0] ?? parts[0] ?? "Djibouti").slice(0, 48);
}

export function getBusinessDistrict(business: Business): string {
  return business.district?.trim() ? business.district : deriveDistrict(business.address);
}

/** Minimal client-safe shape for the directory explorer. */
export function toSlimBusiness(business: Business, categoryId?: number | null): SlimBusiness {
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

export function getCategoryIdByName(categories: readonly Category[], name: string): number | null {
  return categories.find((c) => c.name === name)?.id ?? null;
}

/** A business's category id: FK column first, then lookup by (harvested) name. */
export function businessCategoryId(
  categories: readonly Category[],
  business: Business,
): number | null {
  return business.categoryId ?? getCategoryIdByName(categories, business.category);
}

export function countByCategoryId(dataset: Dataset, categoryId: number): number {
  return dataset.businesses.filter(
    (b) => businessCategoryId(dataset.categories, b) === categoryId,
  ).length;
}

/** Categories that actually have businesses (the other 24 are hidden from selectors). */
export function getActiveCategories(dataset: Dataset): Category[] {
  return dataset.categories.filter((c) => countByCategoryId(dataset, c.id) > 0);
}

export function getRelatedBusinesses(dataset: Dataset, business: Business, count = 3): Business[] {
  const categoryId = businessCategoryId(dataset.categories, business);
  if (categoryId === null) return [];
  return dataset.businesses
    .filter(
      (b) =>
        b.slug !== business.slug && businessCategoryId(dataset.categories, b) === categoryId,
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
] as const;

export function getHomeCategories(categories: readonly Category[]): Category[] {
  const byName = new Map(categories.map((c) => [c.name, c]));
  return HOME_CATEGORY_NAMES.map((name) => byName.get(name)).filter(
    (c): c is Category => Boolean(c),
  );
}

export function getOtherCategories(categories: readonly Category[]): Category[] {
  const homeIds = new Set(getHomeCategories(categories).map((c) => c.id));
  return categories.filter((c) => !homeIds.has(c.id));
}

/**
 * Featured carousel: honestly scored by contactability and ratings
 * (WhatsApp, phone, website, rating ≥4, ≥3 reviews) instead of raw
 * directory order, ties broken by original listing order.
 */
export function getFeaturedBusinesses(businesses: readonly Business[], count = 8): Business[] {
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

export function getCategorySlug(categoryName: string): string {
  return slugifyFr(categoryName);
}

export function getCategoryBySlug(
  categories: readonly Category[],
  slug: string,
): Category | undefined {
  return categories.find((c) => slugifyFr(c.name) === slug);
}

export interface DistrictCount {
  name: string;
  count: number;
}

export function getDistrictCounts(businesses: readonly Business[]): DistrictCount[] {
  const counts = new Map<string, number>();
  for (const business of businesses) {
    const district = getBusinessDistrict(business);
    counts.set(district, (counts.get(district) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));
}

export function getTopDistricts(businesses: readonly Business[], count = 8): DistrictCount[] {
  return getDistrictCounts(businesses).slice(0, count);
}

export function getCategoryStats(
  dataset: Dataset,
  categoryId: number,
): { count: number; topDistricts: string[] } {
  const list = dataset.businesses.filter(
    (b) => businessCategoryId(dataset.categories, b) === categoryId,
  );
  const counts = new Map<string, number>();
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
export function getRecentBusinesses(businesses: readonly Business[]): Business[] {
  const bySlug = new Map(businesses.map((b) => [b.slug, b]));
  const recent = RECENT_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (b): b is Business => Boolean(b),
  );
  return recent.length === RECENT_SLUGS.length ? recent : businesses.slice(-4);
}
