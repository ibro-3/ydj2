import type { MetadataRoute } from "next";
import { getActiveCategories, getAllBusinesses, getAllPosts, getCategorySlug } from "@/lib/data";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    priority,
  });

  const categories = getActiveCategories().map((c) =>
    entry(`/categorie/${getCategorySlug(c.name)}`, 0.7),
  );
  const businesses = getAllBusinesses().map((b) => entry(`/business/${b.slug}`, 0.8));
  const posts = getAllPosts().map((p) => entry(`/blog/${p.slug}`, 0.6));

  return [
    entry("/", 1),
    entry("/annuaire", 0.9),
    entry("/apropos", 0.5),
    entry("/blog", 0.7),
    entry("/contact", 0.5),
    entry("/tarif", 0.6),
    ...categories,
    ...posts,
    ...businesses,
  ];
}
