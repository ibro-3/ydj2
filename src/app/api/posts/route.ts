import { apiErrorFrom, apiOk } from "@/server/http";
import { getDataset } from "@/server/data";

export const dynamic = "force-dynamic";

/** List view: article bodies (contentHtml) only ship on the detail route. */
export async function GET() {
  try {
    const { posts } = await getDataset();
    const data = posts.map(({ contentHtml: _contentHtml, ...summary }) => summary);
    return apiOk({ data });
  } catch (error) {
    return apiErrorFrom(error, "GET /api/posts");
  }
}
