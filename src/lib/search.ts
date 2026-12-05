/** Accent-insensitive normalization: "Hôtel" ~ "hotel", "Échoppe" ~ "echoppe". */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .trim();
}

interface Searchable {
  name: string;
  category: string;
  address: string;
  categoryId?: number | null;
}

export interface BusinessFilter {
  query?: string;
  categoryId?: number | null;
}

/**
 * Single-pass filter over the directory (name / category / address),
 * mirroring the source site's keyword + category search.
 */
export function filterBusinesses<T extends Searchable>(items: readonly T[], filter: BusinessFilter): T[] {
  const query = normalizeText(filter.query ?? "");
  const categoryId = filter.categoryId ?? null;
  if (!query && categoryId === null) return [...items];
  return items.filter((item) => {
    if (categoryId !== null && item.categoryId !== categoryId) return false;
    if (!query) return true;
    return (
      normalizeText(item.name).includes(query) ||
      normalizeText(item.category).includes(query) ||
      normalizeText(item.address).includes(query)
    );
  });
}
