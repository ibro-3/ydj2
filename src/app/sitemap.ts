import type { MetadataRoute } from "next";
import { getActiveCategories, getCategorySlug } from "@/lib/directory";
import { SITE_URL } from "@/lib/site";
import { getDataset } from "@/server/data";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const dataset = await getDataset();
  const now = new Date();
  const entry = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    priority,
  });

  const categories = getActiveCategories(dataset).map((c) =>
    entry(`/categorie/${getCategorySlug(c.name)}`, 0.7),
  );
  const businesses = dataset.businesses.map((b) => entry(`/business/${b.slug}`, 0.8));
  const posts = dataset.posts.map((p) => entry(`/blog/${p.slug}`, 0.6));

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
