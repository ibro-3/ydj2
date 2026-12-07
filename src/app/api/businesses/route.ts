import { businessCategoryId, toSlimBusiness } from "@/lib/directory";
import { filterBusinesses, type BusinessSort } from "@/lib/search";
import { apiErrorFrom, apiOk } from "@/server/http";
import { getDataset } from "@/server/data";

export const dynamic = "force-dynamic";

const SORT_VALUES: BusinessSort[] = ["relevance", "rating", "az"];

function parsePositiveInt(raw: string | null, fallback: number, max?: number): number {
  const parsed = raw === null ? NaN : Number(raw);
  if (!Number.isInteger(parsed) || parsed < 1) return fallback;
  return max === undefined ? parsed : Math.min(parsed, max);
}

/**
 * GET /api/businesses?q=&categoryId=&sort=relevance|rating|az&page=1&pageSize=20
 * Slim directory shape, filtered in memory over the MySQL-backed dataset
 * (same accent-insensitive logic as the site's annuaire).
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const dataset = await getDataset();
    const slims = dataset.businesses.map((b) =>
      toSlimBusiness(b, businessCategoryId(dataset.categories, b)),
    );
    const rawSort = searchParams.get("sort") as BusinessSort | null;
    const sort = rawSort && SORT_VALUES.includes(rawSort) ? rawSort : "relevance";
    const rawCategory = searchParams.get("categoryId");
    const parsedCategory = rawCategory === null ? null : Number(rawCategory);
    const categoryId =
      parsedCategory !== null && Number.isInteger(parsedCategory) ? parsedCategory : null;

    const filtered = filterBusinesses(slims, {
      query: searchParams.get("q") ?? undefined,
      categoryId,
      sort,
    });

    const page = parsePositiveInt(searchParams.get("page"), 1);
    const pageSize = parsePositiveInt(searchParams.get("pageSize"), 20, 100);
    const totalItems = filtered.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const data = filtered.slice((page - 1) * pageSize, page * pageSize);

    return apiOk({ data, pagination: { page, pageSize, totalItems, totalPages } });
  } catch (error) {
    return apiErrorFrom(error, "GET /api/businesses");
  }
}
