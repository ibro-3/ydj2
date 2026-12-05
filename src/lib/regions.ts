import { normalizeText } from "./search";

/** The six regions of Djibouti, as on the original annuaire's city list. */
export const REGIONS = ["Djibouti", "Arta", "Ali Sabieh", "Dikhil", "Obock", "Tadjourah"] as const;

export type RegionName = (typeof REGIONS)[number];

/** Normalized address fragments identifying each region (source spellings included). */
const REGION_KEYWORDS: Record<Exclude<RegionName, "Djibouti">, string[]> = {
  Arta: ["arta"],
  "Ali Sabieh": ["ali sabieh", "ali-sabieh"],
  Dikhil: ["dikhil", "dickil"],
  Obock: ["obock", "oblock"],
  Tadjourah: ["tadjourah", "tadjoura"],
};

/**
 * Derive a business's region from its address/district text.
 * Non-capital regions are checked first (their addresses also contain
 * "Djibouti"); anything else falls back to the capital region.
 */
export function getBusinessRegion(input: { address: string; district?: string | null }): RegionName {
  const haystack = normalizeText(`${input.district ?? ""} ${input.address}`);
  for (const [region, keywords] of Object.entries(REGION_KEYWORDS) as [Exclude<RegionName, "Djibouti">, string[]][]) {
    if (keywords.some((keyword) => haystack.includes(keyword))) return region;
  }
  return "Djibouti";
}

export function isRegionName(value: string | null | undefined): value is RegionName {
  return value !== null && value !== undefined && (REGIONS as readonly string[]).includes(value);
}
