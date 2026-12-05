/** Locale-aware French formatting (Web Interface Guidelines: Intl over hardcoded formats). */

export function formatDateFr(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatNumberFr(value: number): string {
  return new Intl.NumberFormat("fr-FR").format(value);
}

export function formatRatingFr(value: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(value);
}

/** Normalize a harvested Djibouti phone ("00253…", "+(253) …", "77 00 00 00") to digits with country code. */
export function normalizeDjiboutiPhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 8) digits = `253${digits}`;
  return digits.length >= 8 ? digits : null;
}

export function telHref(phone: string | null | undefined): string | null {
  const digits = normalizeDjiboutiPhone(phone);
  return digits ? `tel:+${digits}` : null;
}

export function whatsappHref(whatsapp: string | null | undefined): string | null {
  const digits = normalizeDjiboutiPhone(whatsapp);
  if (!digits) return null;
  const text = encodeURIComponent("Bonjour, je vous contacte depuis Yellow Djibouti.");
  return `https://wa.me/${digits}?text=${text}`;
}
