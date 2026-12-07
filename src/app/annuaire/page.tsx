import type { Metadata } from "next";
import DirectoryExplorer from "@/components/DirectoryExplorer";
import {
  businessCategoryId,
  countByCategoryId,
  getActiveCategories,
  getCategorySlug,
  getDistrictCounts,
  toSlimBusiness,
} from "@/lib/directory";
import { getDataset } from "@/server/data";
import { isRegionName } from "@/lib/regions";
import type { BusinessSort } from "@/lib/search";
import { getCategoryGroup } from "@/lib/taxonomy";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Moteur de recherche d'entreprises à Djibouti | yellowdjibouti",
  description:
    "Trouvez une entreprise à Djibouti : hôtels, restaurants, cliniques, banques, services B2B et plus. Adresses, avis, photos et coordonnées directes.",
  alternates: { canonical: `${SITE_URL}/annuaire` },
};

interface PageProps {
  searchParams: Promise<{
    q?: string;
    keyword?: string;
    category?: string;
    category_id?: string;
    district?: string;
    region?: string;
    contact?: string;
    sort?: string;
  }>;
}

const SORT_VALUES: BusinessSort[] = ["relevance", "rating", "az"];

export default async function AnnuairePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const dataset = await getDataset();
  const initialQuery = params.q ?? params.keyword ?? "";
  const rawCategory = params.category ?? params.category_id;
  const parsedCategory = rawCategory ? Number(rawCategory) : null;
  const initialCategoryId =
    parsedCategory !== null &&
    Number.isInteger(parsedCategory) &&
    dataset.categories.some((c) => c.id === parsedCategory)
      ? parsedCategory
      : null;

  const districts = getDistrictCounts(dataset.businesses);
  const initialDistrict =
    params.district && districts.some((d) => d.name === params.district) ? params.district : null;
  const initialRegion = isRegionName(params.region) ? params.region : null;
  const initialContactOnly = params.contact === "1";
  const initialSort: BusinessSort = SORT_VALUES.includes(params.sort as BusinessSort)
    ? (params.sort as BusinessSort)
    : "relevance";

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

  return (
    <div className="container">
      <div style={{ paddingTop: "2rem" }}>
        <h1 style={{ fontSize: "clamp(1.7rem, 3vw, 2.3rem)", marginBottom: "1.4rem" }}>Trouvez une entreprise</h1>
        <DirectoryExplorer
          businesses={businesses}
          categories={categories}
          districts={districts}
          initialQuery={initialQuery}
          initialCategoryId={initialCategoryId}
          initialDistrict={initialDistrict}
          initialRegion={initialRegion}
          initialContactOnly={initialContactOnly}
          initialSort={initialSort}
        />
      </div>
    </div>
  );
}
