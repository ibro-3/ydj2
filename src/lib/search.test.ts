import { describe, expect, it } from "vitest";
import { filterBusinesses, normalizeText } from "./search";

const items = [
  { slug: "sheraton", name: "Sheraton Djibouti Hotel", category: "Hôtel", categoryId: 13, address: "Plateau du Serpent, Djibouti" },
  { slug: "echoppe", name: "Échoppe Sada", category: "E-commerce et services en ligne", categoryId: 23, address: "Quartier 6 bis" },
  { slug: "kinzy", name: "KINZY", category: "Couture", categoryId: 60, address: "Djibouti ville – Q6" },
];

describe("normalizeText", () => {
  it("strips accents and case", () => {
    expect(normalizeText("HÔTEL Échoppe")).toBe("hotel echoppe");
  });
});

describe("filterBusinesses", () => {
  it("returns everything with no filter", () => {
    expect(filterBusinesses(items, {})).toHaveLength(3);
  });

  it("matches keyword accent-insensitively on category", () => {
    expect(filterBusinesses(items, { query: "hotel" }).map((i) => i.slug)).toEqual(["sheraton"]);
  });

  it("matches accented business names without typing accents", () => {
    expect(filterBusinesses(items, { query: "echoppe" }).map((i) => i.slug)).toEqual(["echoppe"]);
  });

  it("matches address", () => {
    expect(filterBusinesses(items, { query: "quartier 6" }).map((i) => i.slug)).toEqual(["echoppe"]);
  });

  it("filters by category id and combines with query", () => {
    expect(filterBusinesses(items, { categoryId: 60 }).map((i) => i.slug)).toEqual(["kinzy"]);
    expect(filterBusinesses(items, { categoryId: 13, query: "kinzy" })).toHaveLength(0);
  });
});
