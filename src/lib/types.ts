export interface Category {
  id: number;
  name: string;
  /** Local path under /public, or null when the source site has no icon. */
  icon: string | null;
}

export interface Business {
  slug: string;
  name: string;
  description: string;
  paragraphs: string[];
  category: string;
  /** FK to categories.id when the row comes from MySQL; null when unknown. */
  categoryId?: number | null;
  address: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  rating: number | null;
  reviewsCount: number;
  image: string | null;
  district?: string;
  hours?: string[];
  socials?: Partial<Record<"facebook" | "instagram" | "linkedin" | "x", string>>;
  gallery?: string[];
  coords?: { lat: number; lng: number } | null;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  category: string;
  author: string;
  date: string;
  /** ISO publication date used for Intl formatting (posts.date_iso). */
  dateISO: string;
  image: string | null;
  /** Sanitized article HTML harvested from the source detail page. */
  contentHtml: string;
}

/** Minimal shape serialized to the directory client component (server-serialization). */
/**
 * A visitor-submitted review as shown on a business page.
 * Deliberately excludes the author's email (stored server-side only).
 */
export interface SubmittedReview {
  name: string;
  rating: number;
  text: string;
  /** ISO timestamp. */
  date: string;
}

export interface SlimBusiness {
  slug: string;
  name: string;
  category: string;
  categoryId: number | null;
  address: string;
  descriptionExcerpt: string;
  image: string | null;
  rating: number | null;
  reviewsCount: number;
  phone: string | null;
  whatsapp: string | null;
  district: string;
  region: string;
  categorySlug: string;
}
