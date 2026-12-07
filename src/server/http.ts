import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError } from "./db";

/**
 * Shared API response helpers.
 *
 * One error shape everywhere: { error: { code, message } }.
 * 400 malformed JSON · 404 not found · 422 validation · 503 database not
 * configured · 500 generic (details logged server-side, never leaked).
 */

export function apiOk<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function apiError(status: number, code: string, message: string): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function apiNotFound(message = "Ressource introuvable."): NextResponse {
  return apiError(404, "NOT_FOUND", message);
}

export function apiValidationError(message: string): NextResponse {
  return apiError(422, "VALIDATION_ERROR", message);
}

/** Parse a JSON request body; { ok: false } on malformed JSON. */
export async function parseJsonBody(
  request: Request,
): Promise<{ ok: true; body: unknown } | { ok: false }> {
  try {
    return { ok: true, body: await request.json() };
  } catch {
    return { ok: false };
  }
}

function errorCode(error: unknown): string | undefined {
  return (error as { code?: string } | null)?.code;
}

/** Map a thrown repository error to a safe API response. */
export function apiErrorFrom(error: unknown, context: string): NextResponse {
  if (error instanceof DatabaseNotConfiguredError) {
    return apiError(
      503,
      "DATABASE_NOT_CONFIGURED",
      "La base de données n'est pas configurée sur ce serveur.",
    );
  }
  // Foreign-key failure (e.g. unknown category id on signup).
  if (errorCode(error) === "ER_NO_REFERENCED_ROW_2") {
    return apiValidationError("La catégorie sélectionnée n'existe pas.");
  }
  console.error(`[api] ${context}`, error);
  return apiError(500, "INTERNAL_ERROR", "Erreur interne du serveur. Réessayez plus tard.");
}
