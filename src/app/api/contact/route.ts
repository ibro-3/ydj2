import { createContactMessage } from "@/server/data";
import { apiError, apiErrorFrom, apiOk, apiValidationError, parseJsonBody } from "@/server/http";
import { validateContactMessage } from "@/server/validation";

export const dynamic = "force-dynamic";

/** POST { name, email, subject?, message } → stores a contact_messages row. */
export async function POST(request: Request) {
  const parsed = await parseJsonBody(request);
  if (!parsed.ok) {
    return apiError(400, "BAD_REQUEST", "Corps de requête JSON invalide.");
  }
  const validation = validateContactMessage(parsed.body);
  if (!validation.ok) return apiValidationError(validation.message);
  try {
    const id = await createContactMessage(validation.data);
    return apiOk({ data: { id } }, 201);
  } catch (error) {
    return apiErrorFrom(error, "POST /api/contact");
  }
}
