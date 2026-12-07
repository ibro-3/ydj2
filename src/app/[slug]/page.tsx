import { notFound, redirect } from "next/navigation";
import { getBusinessBySlug } from "@/server/data";

/**
 * The source site serves business pages at the root (e.g. /sheraton-djibouti-hotel).
 * Static routes (annuaire, blog, tarif…) take precedence; known business
 * slugs redirect to the canonical /business/[slug] URL.
 */
export default async function RootSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await getBusinessBySlug(slug)) {
    redirect(`/business/${slug}`);
  }
  notFound();
}
