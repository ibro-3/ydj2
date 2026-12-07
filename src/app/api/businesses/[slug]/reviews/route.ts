import { createReview, getBusinessBySlug, getReviewsByBusinessSlug } from "@/server/data";
import { apiError, apiErrorFrom, apiNotFound, apiOk, apiValidationError, parseJsonBody } from "@/server/http";
import { validateReview } from "@/server/validation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const slug = (await params).slug;
    if (!(await getBusinessBySlug(slug))) return apiNotFound("Entreprise introuvable.");
    const reviews = await getReviewsByBusinessSlug(slug);
    return apiOk({ data: reviews });
  } catch (error) {
    return apiErrorFrom(error, "GET /api/businesses/[slug]/reviews");
  }
}

/** POST { name, email, rating, comment } — email is stored, never returned. */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const parsed = await parseJsonBody(request);
  if (!parsed.ok) {
    return apiError(400, "BAD_REQUEST", "Corps de requête JSON invalide.");
  }
  const validation = validateReview(parsed.body);
  if (!validation.ok) return apiValidationError(validation.message);
  try {
    const slug = (await params).slug;
    const review = await createReview(slug, validation.data);
    if (!review) return apiNotFound("Entreprise introuvable.");
    return apiOk({ data: review }, 201);
  } catch (error) {
    return apiErrorFrom(error, "POST /api/businesses/[slug]/reviews");
  }
}
