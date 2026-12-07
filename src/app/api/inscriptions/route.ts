import { createBusinessSignup } from "@/server/data";
import { apiError, apiErrorFrom, apiOk, apiValidationError, parseJsonBody } from "@/server/http";
import { validateBusinessSignup } from "@/server/validation";

export const dynamic = "force-dynamic";

/**
 * POST a business signup submission (inscription_annuaire plans).
 * Stored as pending in business_signups — an operator reviews it before
 * creating the live business row.
 */
export async function POST(request: Request) {
  const parsed = await parseJsonBody(request);
  if (!parsed.ok) {
    return apiError(400, "BAD_REQUEST", "Corps de requête JSON invalide.");
  }
  const validation = validateBusinessSignup(parsed.body);
  if (!validation.ok) return apiValidationError(validation.message);
  try {
    const id = await createBusinessSignup(validation.data);
    return apiOk({ data: { id } }, 201);
  } catch (error) {
    return apiErrorFrom(error, "POST /api/inscriptions");
  }
}
