import { cache } from "react";
import businessesJson from "../data/businesses.json";
import categoriesJson from "../data/categories.json";
import postsJson from "../data/posts.json";
import type { BlogPost, Business, Category, SlimBusiness } from "./types";

const businesses = businessesJson as Business[];
const categories = categoriesJson as Category[];
// Harvested detail-page dates (ISO), used for Intl.DateTimeFormat("fr-FR").
const POST_ISO_DATES: Record<number, string> = {
  17: "2025-02-26",
  12: "2024-12-16",
  11: "2024-12-08",
  7: "2024-10-21",
  6: "2024-10-19",
  2: "2024-10-13",
  1: "2024-09-02",
};
const posts: BlogPost[] = (postsJson as BlogPost[]).map((p) => ({
  ...p,
  dateISO: POST_ISO_DATES[p.id] ?? "",
}));

// Index maps built once per server process (js-index-maps):
// slug -> business, category name/id -> category, category id -> businesses.
const businessBySlug = new Map(businesses.map((b) => [b.slug, b]));
const categoryById = new Map(categories.map((c) => [c.id, c]));
const categoryByName = new Map(categories.map((c) => [c.name, c]));
const businessesByCategoryId = new Map<number, Business[]>();
for (const business of businesses) {
  const category = categoryByName.get(business.category);
  if (!category) continue;
  const list = businessesByCategoryId.get(category.id);
  if (list) list.push(business);
  else businessesByCategoryId.set(category.id, [business]);
}

export const getAllBusinesses = cache((): Business[] => businesses);
export const getAllCategories = cache((): Category[] => categories);
export const getAllPosts = cache((): BlogPost[] => posts);

export function getBusinessBySlug(slug: string): Business | undefined {
  return businessBySlug.get(slug);
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return posts.find((p) => p.slug === slug);
}

export function getCategoryIdByName(name: string): number | null {
  return categoryByName.get(name)?.id ?? null;
}

export function getCategoryByName(name: string): Category | undefined {
  return categoryByName.get(name);
}

export function countByCategoryId(categoryId: number): number {
  return businessesByCategoryId.get(categoryId)?.length ?? 0;
}

export function getRelatedBusinesses(business: Business, count = 3): Business[] {
  const categoryId = getCategoryIdByName(business.category);
  if (categoryId === null) return [];
  return (businessesByCategoryId.get(categoryId) ?? [])
    .filter((b) => b.slug !== business.slug)
    .slice(0, count);
}

/** Minimal client-safe shape for the directory explorer. */
export function toSlimBusiness(business: Business): SlimBusiness {
  return {
    slug: business.slug,
    name: business.name,
    category: business.category,
    categoryId: getCategoryIdByName(business.category),
    address: business.address,
    descriptionExcerpt:
      business.description.length > 240
        ? `${business.description.slice(0, 240).trimEnd()}…`
        : business.description,
    image: business.image,
    rating: business.rating,
    reviewsCount: business.reviewsCount,
  };
}

// Homepage category tiles, in the same order as the source site.
export const HOME_CATEGORY_NAMES = [
  "Hôtel",
  "Informatique et bureautique",
  "Banque",
  "E-commerce et services en ligne",
  "Communication et Marketing",
] as const;

export function getHomeCategories(): Category[] {
  return HOME_CATEGORY_NAMES.map((name) => categoryByName.get(name)).filter(
    (c): c is Category => Boolean(c),
  );
}

export function getOtherCategories(): Category[] {
  const homeIds = new Set(getHomeCategories().map((c) => c.id));
  return categories.filter((c) => !homeIds.has(c.id));
}

/** Featured carousel: first directory entries (Sheraton first, as on the source homepage). */
export function getFeaturedBusinesses(count = 8): Business[] {
  return businesses.slice(0, count);
}

const RECENT_SLUGS = ["exena-fxena", "doctomeet", "tasty-crousty", "goat-wellness"];

/** "Récemment inscrits" list from the source homepage, with a safe fallback. */
export function getRecentBusinesses(): Business[] {
  const recent = RECENT_SLUGS.map((slug) => businessBySlug.get(slug)).filter(
    (b): b is Business => Boolean(b),
  );
  return recent.length === RECENT_SLUGS.length ? recent : businesses.slice(-4);
}

export { categoryById };
