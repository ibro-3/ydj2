// Shared pure formatting/escaping helpers — single source for the browser
// (directory.js) and the Node generator (tools/lib/data.mjs re-exports these,
// tools/lib/render.mjs imports escapeHtml from here). Ports of the former
// src/lib/format.ts; behavior covered by tools/lib/data.test.mjs.

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Locale-aware French formatting (Intl over hardcoded formats). */
export function formatDateFr(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatNumberFr(value) {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatRatingFr(value) {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}

/** Normalize a harvested Djibouti phone ("00253…", "+(253) …", "77 00 00 00") to digits with country code. */
export function normalizeDjiboutiPhone(phone) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 8) digits = `253${digits}`;
  return digits.length >= 8 ? digits : null;
}

export function telHref(phone) {
  const digits = normalizeDjiboutiPhone(phone);
  return digits ? `tel:+${digits}` : null;
}

export function whatsappHref(whatsapp) {
  const digits = normalizeDjiboutiPhone(whatsapp);
  if (!digits) return null;
  const text = encodeURIComponent("Bonjour, je vous contacte depuis Yellow Djibouti.");
  return `https://wa.me/${digits}?text=${text}`;
}
