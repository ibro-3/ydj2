import { describe, expect, it } from "vitest";
import {
  countByCategoryId,
  deriveDistrict,
  getActiveCategories,
  getCategoryIdByName,
  getDistrictCounts,
  getFeaturedBusinesses,
  getRelatedBusinesses,
  toSlimBusiness,
  type Dataset,
} from "./directory";
import type { Business, Category } from "./types";

const categories: Category[] = [
  { id: 1, name: "Hôtel", icon: "/assets/categories/hotel.png" },
  { id: 2, name: "Banque", icon: null },
  { id: 3, name: "Sans entreprise", icon: null },
];

function business(overrides: Partial<Business>): Business {
  return {
    slug: "biz",
    name: "Biz",
    description: "description",
    paragraphs: ["description"],
    category: "Hôtel",
    categoryId: 1,
    address: "Plateau du Serpent, Djibouti",
    phone: null,
    whatsapp: null,
    email: null,
    website: null,
    rating: null,
    reviewsCount: 0,
    image: null,
    ...overrides,
  };
}

const dataset: Dataset = {
  categories,
  posts: [],
  businesses: [
    business({ slug: "a", name: "Alpha", whatsapp: "+25377000000", rating: 5, reviewsCount: 4 }),
    business({ slug: "b", name: "Beta", category: "Banque", categoryId: 2, address: "Héron, Djibouti" }),
    business({ slug: "c", name: "Gamma", address: "Plateau du Serpent, Djibouti" }),
  ],
};

describe("deriveDistrict", () => {
  it("takes the first meaningful address segment and skips the city", () => {
    expect(deriveDistrict("Plateau du Serpent, Djibouti")).toBe("Plateau du Serpent");
    expect(deriveDistrict("Djibouti")).toBe("Djibouti");
  });
});

describe("directory helpers over an in-memory dataset", () => {
  it("resolves category ids by name", () => {
    expect(getCategoryIdByName(categories, "Banque")).toBe(2);
    expect(getCategoryIdByName(categories, "Inconnu")).toBeNull();
  });

  it("counts businesses per category and hides empty categories", () => {
    expect(countByCategoryId(dataset, 1)).toBe(2);
    expect(countByCategoryId(dataset, 3)).toBe(0);
    expect(getActiveCategories(dataset).map((c) => c.id)).toEqual([1, 2]);
  });

  it("counts districts, most frequent first", () => {
    expect(getDistrictCounts(dataset.businesses)).toEqual([
      { name: "Plateau du Serpent", count: 2 },
      { name: "Héron", count: 1 },
    ]);
  });

  it("ranks featured businesses by contactability and rating", () => {
    expect(getFeaturedBusinesses(dataset.businesses, 1)[0]?.slug).toBe("a");
  });

  it("returns related businesses from the same category only", () => {
    const alpha = dataset.businesses[0]!;
    expect(getRelatedBusinesses(dataset, alpha, 3).map((b) => b.slug)).toEqual(["c"]);
  });

  it("builds the slim client shape with region and category slug", () => {
    const slim = toSlimBusiness(dataset.businesses[1]!, 2);
    expect(slim.categoryId).toBe(2);
    expect(slim.categorySlug).toBe("banque");
    expect(slim.district).toBe("Héron");
    expect(slim.region).toBeTruthy();
  });
});
