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
