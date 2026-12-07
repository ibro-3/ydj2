import { apiErrorFrom, apiNotFound, apiOk } from "@/server/http";
import { getPostBySlug } from "@/server/data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const post = await getPostBySlug((await params).slug);
    if (!post) return apiNotFound("Article introuvable.");
    return apiOk({ data: post });
  } catch (error) {
    return apiErrorFrom(error, "GET /api/posts/[slug]");
  }
}
