/**
 * Boundary validation for the write API.
 *
 * Every POST body is untrusted: these validators are the only place raw
 * input crosses into typed, length-capped values that later reach
 * parameterized SQL. Nothing downstream re-validates.
 */

export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string | null;
  message: string;
}

export interface ReviewInput {
  name: string;
  email: string;
  rating: number;
  comment: string;
}

export interface BusinessSignupInput {
  planId: number | null;
  planName: string | null;
  businessName: string;
  categoryId: number | null;
  phone: string;
  email: string;
  website: string | null;
  address: string;
  description: string | null;
}

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fail<T>(message: string): ValidationResult<T> {
  return { ok: false, message };
}

/** Required trimmed string within [min, max]; null when invalid. */
function reqString(
  body: Record<string, unknown>,
  field: string,
  max: number,
  min = 1,
): string | null {
  const value = body[field];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length < min || trimmed.length > max) return null;
  return trimmed;
}

/** Optional trimmed string; null when absent/empty, undefined when invalid. */
function optString(
  body: Record<string, unknown>,
  field: string,
  max: number,
): string | null | undefined {
  const value = body[field];
  if (value === undefined || value === null) return null;
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  if (trimmed.length > max) return undefined;
  return trimmed;
}

function validEmail(value: string | null): value is string {
  return value !== null && value.length <= 254 && EMAIL_RE.test(value);
}

/** Optional positive-integer id; undefined when present but malformed. */
function optId(body: Record<string, unknown>, field: string): number | null | undefined {
  const value = body[field];
  if (value === undefined || value === null) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value <= 0) return undefined;
  return value;
}

export function validateContactMessage(body: unknown): ValidationResult<ContactMessageInput> {
  if (!isPlainObject(body)) return fail("Corps de requête invalide.");
  const name = reqString(body, "name", 255);
  const email = reqString(body, "email", 254);
  const message = reqString(body, "message", 5000);
  const subject = optString(body, "subject", 512);
  if (!name) return fail("Le nom est requis.");
  if (!validEmail(email)) return fail("Un email valide est requis.");
  if (!message) return fail("Le message est requis.");
  if (subject === undefined) return fail("Le sujet est trop long.");
  return { ok: true, data: { name, email, subject, message } };
}

export function validateReview(body: unknown): ValidationResult<ReviewInput> {
  if (!isPlainObject(body)) return fail("Corps de requête invalide.");
  const name = reqString(body, "name", 255);
  const email = reqString(body, "email", 254);
  const comment = reqString(body, "comment", 2000);
  const rating = body["rating"];
  if (!name) return fail("Le nom est requis.");
  if (!validEmail(email)) return fail("Un email valide est requis.");
  if (!comment) return fail("L'avis est requis.");
  if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return fail("La note doit être un entier entre 1 et 5.");
  }
  return { ok: true, data: { name, email, rating, comment } };
}

export function validateBusinessSignup(body: unknown): ValidationResult<BusinessSignupInput> {
  if (!isPlainObject(body)) return fail("Corps de requête invalide.");
  const businessName = reqString(body, "businessName", 255);
  const phone = reqString(body, "phone", 32);
  const email = reqString(body, "email", 254);
  const address = reqString(body, "address", 512);
  const website = optString(body, "website", 512);
  const description = optString(body, "description", 5000);
  const planName = optString(body, "planName", 128);
  const planId = optId(body, "planId");
  const categoryId = optId(body, "categoryId");
  if (!businessName) return fail("Le nom de l'entreprise est requis.");
  if (!phone) return fail("Le téléphone est requis.");
  if (!validEmail(email)) return fail("Un email valide est requis.");
  if (!address) return fail("L'adresse est requise.");
  if (website === undefined || planName === undefined || description === undefined) {
    return fail("Un champ est trop long ou invalide.");
  }
  if (planId === undefined || categoryId === undefined) {
    return fail("Identifiant invalide.");
  }
  if (website !== null) {
    let url: URL;
    try {
      url = new URL(website);
    } catch {
      return fail("Le site web doit être une URL valide.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return fail("Le site web doit commencer par http:// ou https://.");
    }
  }
  return {
    ok: true,
    data: {
      planId,
      planName,
      businessName,
      categoryId,
      phone,
      email,
      website,
      address,
      description,
    },
  };
}
