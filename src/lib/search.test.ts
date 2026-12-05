import { describe, expect, it } from "vitest";
import { getBusinessRegion } from "./regions";
import { filterBusinesses, normalizeText } from "./search";

const items = [
  { slug: "sheraton", name: "Sheraton Djibouti Hotel", category: "Hôtel", categoryId: 13, address: "Plateau du Serpent, Djibouti", district: "Plateau du Serpent", phone: "+253 21 32 80 00", whatsapp: "+25377544707", rating: 4, reviewsCount: 12 },
  { slug: "echoppe", name: "Échoppe Sada", category: "E-commerce et services en ligne", categoryId: 23, address: "Quartier 6 bis", district: "Quartier 6 bis", phone: "0025377474163", whatsapp: null, rating: 5, reviewsCount: 3 },
  { slug: "kinzy", name: "KINZY", category: "Couture", categoryId: 60, address: "Djibouti ville – Q6", district: "Q6", phone: null, whatsapp: null, rating: null, reviewsCount: 0 },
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

  it("filters by district (quartier) accent-insensitively", () => {
    expect(filterBusinesses(items, { district: "plateau du serpent" }).map((i) => i.slug)).toEqual(["sheraton"]);
    expect(filterBusinesses(items, { query: "quartier 6" }).map((i) => i.slug)).toEqual(["echoppe"]);
  });

  it("contactOnly keeps only businesses with phone or WhatsApp", () => {
    expect(filterBusinesses(items, { contactOnly: true }).map((i) => i.slug)).toEqual(["sheraton", "echoppe"]);
  });

  it("filters by region", () => {
    const regional = [
      { ...items[0], region: "Djibouti" },
      { ...items[1], region: "Arta" },
      { ...items[2], region: "Tadjourah" },
    ];
    expect(filterBusinesses(regional, { region: "arta" }).map((i) => i.slug)).toEqual(["echoppe"]);
    expect(filterBusinesses(regional, { region: "Tadjourah" }).map((i) => i.slug)).toEqual(["kinzy"]);
  });

  it("sorts by rating then reviews, and A–Z in French", () => {
    expect(filterBusinesses(items, { sort: "rating" }).map((i) => i.slug)).toEqual(["echoppe", "sheraton", "kinzy"]);
    expect(filterBusinesses(items, { sort: "az" }).map((i) => i.slug)).toEqual(["echoppe", "kinzy", "sheraton"]);
  });
});

describe("getBusinessRegion", () => {
  it("maps addresses to the six regions, including source spellings", () => {
    expect(getBusinessRegion({ address: "Gadileh Resort, Tadjourah" })).toBe("Tadjourah");
    expect(getBusinessRegion({ address: "Centre, Dickil" })).toBe("Dikhil");
    expect(getBusinessRegion({ address: "Rue de Rome, Ali Sabieh" })).toBe("Ali Sabieh");
    expect(getBusinessRegion({ address: "Plateau du Serpent, Djibouti" })).toBe("Djibouti");
    expect(getBusinessRegion({ address: "Ambouli", district: "Ambouli" })).toBe("Djibouti");
  });
});
