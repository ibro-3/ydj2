import type { Metadata } from "next";
import DirectoryExplorer from "@/components/DirectoryExplorer";
import { categoryById, countByCategoryId, getAllBusinesses, getAllCategories, toSlimBusiness } from "@/lib/data";

export const metadata: Metadata = {
  title: "Annuaire des entreprises à Djibouti | yellowdjibouti",
  description:
    "Trouvez une entreprise à Djibouti : hôtels, restaurants, cliniques, banques, services B2B et plus. Adresses, avis, photos et coordonnées directes.",
};

interface PageProps {
  searchParams: Promise<{ q?: string; keyword?: string; category?: string; category_id?: string }>;
}

export default async function AnnuairePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const initialQuery = params.q ?? params.keyword ?? "";
  const rawCategory = params.category ?? params.category_id;
  const parsedCategory = rawCategory ? Number(rawCategory) : null;
  const initialCategoryId =
    parsedCategory !== null && Number.isInteger(parsedCategory) && categoryById.has(parsedCategory)
      ? parsedCategory
      : null;

  const businesses = getAllBusinesses().map(toSlimBusiness);
  const categories = getAllCategories().map((c) => ({
    id: c.id,
    name: c.name,
    count: countByCategoryId(c.id),
  }));

  return (
    <div className="container">
      <div style={{ paddingTop: "2rem" }}>
        <h1 style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", marginBottom: "1.4rem" }}>Trouvez une entreprise</h1>
        <DirectoryExplorer
          businesses={businesses}
          categories={categories}
          initialQuery={initialQuery}
          initialCategoryId={initialCategoryId}
        />
      </div>
    </div>
  );
}
