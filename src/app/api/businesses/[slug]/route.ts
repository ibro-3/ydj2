import { apiErrorFrom, apiNotFound, apiOk } from "@/server/http";
import { getBusinessBySlug } from "@/server/data";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const business = await getBusinessBySlug((await params).slug);
    if (!business) return apiNotFound("Entreprise introuvable.");
    return apiOk({ data: business });
  } catch (error) {
    return apiErrorFrom(error, "GET /api/businesses/[slug]");
  }
}
