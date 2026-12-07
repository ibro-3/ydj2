import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import DirectoryExplorer from "@/components/DirectoryExplorer";
import {
  businessCategoryId,
  countByCategoryId,
  getActiveCategories,
  getCategoryBySlug,
  getCategorySlug,
  getCategoryStats,
  getDistrictCounts,
  toSlimBusiness,
} from "@/lib/directory";
import { getDataset } from "@/server/data";
import { formatNumberFr } from "@/lib/format";
import { getCategoryGroup } from "@/lib/taxonomy";
import { SITE_URL } from "@/lib/site";

export const dynamicParams = false;
export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const dataset = await getDataset();
  return getActiveCategories(dataset).map((c) => ({ slug: getCategorySlug(c.name) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const dataset = await getDataset();
  const category = getCategoryBySlug(dataset.categories, (await params).slug);
  if (!category) return {};
  const { count } = getCategoryStats(dataset, category.id);
  return {
    title: `${category.name} à Djibouti | yellowdjibouti`,
    description: `Trouvez les meilleures entreprises dans la catégorie ${category.name} à Djibouti : ${count} établissements avec adresses, avis et contact direct WhatsApp, téléphone et email.`,
    alternates: { canonical: `${SITE_URL}/categorie/${getCategorySlug(category.name)}` },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const dataset = await getDataset();
  const category = getCategoryBySlug(dataset.categories, (await params).slug);
  if (!category) notFound();

  const { count, topDistricts } = getCategoryStats(dataset, category.id);
  const businesses = dataset.businesses.map((b) =>
    toSlimBusiness(b, businessCategoryId(dataset.categories, b)),
  );
  const categories = getActiveCategories(dataset).map((c) => ({
    id: c.id,
    name: c.name,
    slug: getCategorySlug(c.name),
    group: getCategoryGroup(c.name),
    count: countByCategoryId(dataset, c.id),
  }));
  const districts = getDistrictCounts(dataset.businesses);

  return (
    <div className="container">
      <nav aria-label="Fil d'Ariane">
        <ol className="crumbs">
          <li>
            <Link href="/">Accueil</Link>
          </li>
          <li>
            <Link href="/annuaire">Moteur de recherche</Link>
          </li>
          <li aria-current="page">{category.name}</li>
        </ol>
      </nav>

      <h1 style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)" }}>{category.name} à Djibouti</h1>
      <p style={{ maxWidth: 760 }}>
        Trouvez les entreprises de confiance dans la catégorie <strong>{category.name}</strong> à Djibouti :{" "}
        {formatNumberFr(count)} établissement{count > 1 ? "s" : ""} avec adresses, avis et contact direct
        (WhatsApp, téléphone, email).{" "}
        {topDistricts.length > 0 ? (
          <>
            Zones les plus présentes :{" "}
            {topDistricts.map((district, i) => (
              <span key={district}>
                <Link href={`/annuaire?category=${category.id}&district=${encodeURIComponent(district)}`}>{district}</Link>
                {i < topDistricts.length - 1 ? ", " : ""}
              </span>
            ))}
            .
          </>
        ) : null}
      </p>

      <DirectoryExplorer
        businesses={businesses}
        categories={categories}
        districts={districts}
        initialCategoryId={category.id}
      />
    </div>
  );
}
