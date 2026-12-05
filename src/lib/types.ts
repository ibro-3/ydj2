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
  address: string;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  rating: number | null;
  reviewsCount: number;
  image: string | null;
}

export interface BlogPost {
  id: number;
  slug: string;
  title: string;
  category: string;
  author: string;
  date: string;
  /** ISO publication date used for Intl formatting (added in src/lib/data.ts). */
  dateISO: string;
  image: string | null;
  /** Sanitized article HTML harvested from the source detail page. */
  contentHtml: string;
}

/** Minimal shape serialized to the directory client component (server-serialization). */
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
}
