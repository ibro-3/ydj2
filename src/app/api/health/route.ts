import { isDatabaseConfigured, pingDatabase } from "@/server/db";
import { apiError, apiOk } from "@/server/http";

export const dynamic = "force-dynamic";

/** Liveness/readiness probe: 200 when serving, 503 when MySQL is down. */
export async function GET() {
  if (!isDatabaseConfigured()) {
    return apiOk({ status: "ok", database: "not_configured" });
  }
  try {
    await pingDatabase();
    return apiOk({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("[api] health check failed", error);
    return apiError(503, "DATABASE_UNAVAILABLE", "Base de données indisponible.");
  }
}
