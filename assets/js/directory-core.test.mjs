import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { filterBusinesses, normalizeText } from "./directory-core.mjs";

const items = [
  { slug: "sheraton", name: "Sheraton Djibouti Hotel", category: "Hôtel", categoryId: 13, address: "Plateau du Serpent, Djibouti", district: "Plateau du Serpent", region: "Djibouti", phone: "+253 21 32 80 00", whatsapp: "+25377544707", rating: 4, reviewsCount: 12 },
  { slug: "echoppe", name: "Échoppe Sada", category: "E-commerce et services en ligne", categoryId: 23, address: "Quartier 6 bis", district: "Quartier 6 bis", region: "Arta", phone: "0025377474163", whatsapp: null, rating: 5, reviewsCount: 3 },
  { slug: "kinzy", name: "KINZY", category: "Couture", categoryId: 60, address: "Djibouti ville – Q6", district: "Q6", region: "Tadjourah", phone: null, whatsapp: null, rating: null, reviewsCount: 0 },
];

describe("normalizeText", () => {
  it("strips accents and case", () => assert.equal(normalizeText("HÔTEL Échoppe"), "hotel echoppe"));
});

describe("filterBusinesses", () => {
  it("no filter returns everything", () => assert.equal(filterBusinesses(items, {}).length, 3));
  it("accent-insensitive category match", () =>
    assert.deepEqual(filterBusinesses(items, { query: "hotel" }).map((i) => i.slug), ["sheraton"]));
  it("accent-insensitive name match", () =>
    assert.deepEqual(filterBusinesses(items, { query: "echoppe" }).map((i) => i.slug), ["echoppe"]));
  it("categoryId + query combine", () => {
    assert.deepEqual(filterBusinesses(items, { categoryId: 60 }).map((i) => i.slug), ["kinzy"]);
    assert.equal(filterBusinesses(items, { categoryId: 13, query: "kinzy" }).length, 0);
  });
  it("district filter", () =>
    assert.deepEqual(filterBusinesses(items, { district: "plateau du serpent" }).map((i) => i.slug), ["sheraton"]));
  it("contactOnly keeps phone/WhatsApp only", () =>
    assert.deepEqual(filterBusinesses(items, { contactOnly: true }).map((i) => i.slug), ["sheraton", "echoppe"]));
  it("region filter", () =>
    assert.deepEqual(filterBusinesses(items, { region: "arta" }).map((i) => i.slug), ["echoppe"]));
  it("sort rating then reviews; az in French", () => {
    assert.deepEqual(filterBusinesses(items, { sort: "rating" }).map((i) => i.slug), ["echoppe", "sheraton", "kinzy"]);
    assert.deepEqual(filterBusinesses(items, { sort: "az" }).map((i) => i.slug), ["echoppe", "kinzy", "sheraton"]);
  });
});
