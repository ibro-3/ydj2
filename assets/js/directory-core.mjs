// Accent-insensitive directory filtering. Ported from src/lib/search.ts —
// this module is the single source used by both the browser (directory.js)
// and the Node test suites / generator (via tools/lib/data.mjs re-export).

/** Accent-insensitive normalization: "Hôtel" ~ "hotel", "Échoppe" ~ "echoppe". */
export function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

/**
 * Single-pass filter over the directory (name / category / address / district),
 * mirroring the source site's keyword + category search, plus district,
 * region, contactable-only, and sorting.
 * filter: { query?, categoryId?, district?, region?, contactOnly?, sort? }
 * sort: "relevance" | "rating" | "az"
 */
export function filterBusinesses(items, filter = {}) {
  const query = normalizeText(filter.query ?? "");
  const categoryId = filter.categoryId ?? null;
  const district = filter.district ? normalizeText(filter.district) : null;
  const region = filter.region ? normalizeText(filter.region) : null;
  const contactOnly = filter.contactOnly ?? false;

  const result = items.filter((item) => {
    if (categoryId !== null && item.categoryId !== categoryId) return false;
    if (region !== null && normalizeText(item.region ?? "") !== region) return false;
    if (district !== null && normalizeText(item.district ?? "") !== district) return false;
    if (contactOnly && !item.phone && !item.whatsapp) return false;
    if (!query) return true;
    return (
      normalizeText(item.name).includes(query) ||
      normalizeText(item.category).includes(query) ||
      normalizeText(item.address).includes(query) ||
      normalizeText(item.district ?? "").includes(query)
    );
  });

  if (filter.sort === "rating") {
    return result.sort((a, b) => {
      const byRating = (b.rating ?? -1) - (a.rating ?? -1);
      if (byRating !== 0) return byRating;
      return (b.reviewsCount ?? 0) - (a.reviewsCount ?? 0);
    });
  }
  if (filter.sort === "az") {
    return result.sort((a, b) => a.name.localeCompare(b.name, "fr"));
  }
  return result;
}
