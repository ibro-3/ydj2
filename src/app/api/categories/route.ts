import { countByCategoryId, getCategorySlug } from "@/lib/directory";
import { apiErrorFrom, apiOk } from "@/server/http";
import { getDataset } from "@/server/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dataset = await getDataset();
    const data = dataset.categories.map((category) => ({
      id: category.id,
      name: category.name,
      icon: category.icon,
      slug: getCategorySlug(category.name),
      businessCount: countByCategoryId(dataset, category.id),
    }));
    return apiOk({ data });
  } catch (error) {
    return apiErrorFrom(error, "GET /api/categories");
  }
}
