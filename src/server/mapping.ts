import type { BlogPost, Business, Category } from "@/lib/types";

/**
 * MySQL row → domain type mapping.
 *
 * mysql2 quirks handled here: DECIMAL columns come back as strings, JSON
 * columns are usually pre-parsed but may be strings depending on driver
 * options, and DATE columns may be strings or Date objects. Invalid JSON
 * falls back to empty values rather than crashing a page render.
 */

export interface CategoryRow {
  id: number;
  name: string;
  icon: string | null;
}

export interface BusinessRow {
  slug: string;
  name: string;
  description: string;
  paragraphs: unknown;
  category_name: string;
  joined_category_name: string | null;
  category_id: number | null;
  address: string;
  district: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  rating: string | number | null;
  reviews_count: number;
  image: string | null;
  hours: unknown;
  socials: unknown;
  gallery: unknown;
  lat: string | number | null;
  lng: string | number | null;
}

export interface PostRow {
  id: number;
  slug: string;
  title: string;
  category: string;
  author: string;
  date: string;
  date_iso: string | Date | null;
  image: string | null;
  content_html: string;
}

function parseJsonColumn(value: unknown, fallback: unknown): unknown {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return fallback;
    }
  }
  return value;
}

function stringArray(value: unknown): string[] {
  const parsed = parseJsonColumn(value, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter((item): item is string => typeof item === "string");
}

function stringRecord(value: unknown): Partial<Record<"facebook" | "instagram" | "linkedin" | "x", string>> {
  const parsed = parseJsonColumn(value, {});
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
  const out: Partial<Record<"facebook" | "instagram" | "linkedin" | "x", string>> = {};
  for (const key of ["facebook", "instagram", "linkedin", "x"] as const) {
    const entry = (parsed as Record<string, unknown>)[key];
    if (typeof entry === "string" && entry) out[key] = entry;
  }
  return out;
}

function toNullableNumber(value: string | number | null): number | null {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function formatISODate(value: string | Date | null): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

export function mapCategoryRow(row: CategoryRow): Category {
  return { id: Number(row.id), name: row.name, icon: row.icon ?? null };
}

export function mapBusinessRow(row: BusinessRow): Business {
  const lat = toNullableNumber(row.lat);
  const lng = toNullableNumber(row.lng);
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    paragraphs: stringArray(row.paragraphs),
    category: row.joined_category_name ?? row.category_name,
    categoryId: row.category_id ?? null,
    address: row.address,
    phone: row.phone ?? null,
    whatsapp: row.whatsapp ?? null,
    email: row.email ?? null,
    website: row.website ?? null,
    rating: toNullableNumber(row.rating),
    reviewsCount: Number(row.reviews_count ?? 0),
    image: row.image ?? null,
    district: row.district ?? undefined,
    hours: stringArray(row.hours),
    socials: stringRecord(row.socials),
    gallery: stringArray(row.gallery),
    coords: lat !== null && lng !== null ? { lat, lng } : null,
  };
}

export function mapPostRow(row: PostRow): BlogPost {
  return {
    id: Number(row.id),
    slug: row.slug,
    title: row.title,
    category: row.category,
    author: row.author,
    date: row.date,
    dateISO: formatISODate(row.date_iso),
    image: row.image ?? null,
    contentHtml: row.content_html,
  };
}
