import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  countByCategoryId, deriveDistrict, filterBusinesses, formatDateFr, formatNumberFr,
  formatRatingFr, getActiveCategories, getBusinessRegion, getCategorySlug, getDistrictCounts,
  getFeaturedBusinesses, getPlanById, getPlanFeatures, getRecentBusinesses, getRelatedBusinesses,
  normalizeDjiboutiPhone, normalizeText, slugifyFr, telHref, toSlimBusiness, whatsappHref,
} from "./data.mjs";

const categories = [
  { id: 1, name: "Hôtel", icon: "/assets/categories/hotel.png" },
  { id: 2, name: "Banque", icon: null },
  { id: 3, name: "Sans entreprise", icon: null },
];
function business(overrides = {}) {
  return {
    slug: "biz", name: "Biz", description: "description", paragraphs: ["description"],
    category: "Hôtel", categoryId: 1, address: "Plateau du Serpent, Djibouti",
    phone: null, whatsapp: null, email: null, website: null,
    rating: null, reviewsCount: 0, image: null, ...overrides,
  };
}
const dataset = {
  categories, posts: [],
  businesses: [
    business({ slug: "a", name: "Alpha", whatsapp: "+25377000000", rating: 5, reviewsCount: 4 }),
    business({ slug: "b", name: "Beta", category: "Banque", categoryId: 2, address: "Héron, Djibouti" }),
    business({ slug: "c", name: "Gamma" }),
  ],
};

describe("slugifyFr / getCategorySlug", () => {
  it("strips accents and turns & into et", () => {
    assert.equal(slugifyFr("Hôtel"), "hotel");
    assert.equal(getCategorySlug("Écoles et Universités Privées"), "ecoles-et-universites-privees");
    assert.equal(slugifyFr("Auto & mobilité"), "auto-et-mobilite");
  });
});

describe("deriveDistrict + regions", () => {
  it("takes first meaningful segment, skips the city", () => {
    assert.equal(deriveDistrict("Plateau du Serpent, Djibouti"), "Plateau du Serpent");
    assert.equal(deriveDistrict("Djibouti"), "Djibouti");
  });
  it("maps addresses to the six regions incl. source spellings", () => {
    assert.equal(getBusinessRegion({ address: "Gadileh Resort, Tadjourah" }), "Tadjourah");
    assert.equal(getBusinessRegion({ address: "Centre, Dickil" }), "Dikhil");
    assert.equal(getBusinessRegion({ address: "Rue de Rome, Ali Sabieh" }), "Ali Sabieh");
    assert.equal(getBusinessRegion({ address: "Plateau du Serpent, Djibouti" }), "Djibouti");
  });
});

describe("directory helpers", () => {
  it("counts per category and hides empty categories", () => {
    assert.equal(countByCategoryId(dataset, 1), 2);
    assert.equal(countByCategoryId(dataset, 3), 0);
    assert.deepEqual(getActiveCategories(dataset).map((c) => c.id), [1, 2]);
  });
  it("counts districts most-frequent first", () => {
    assert.deepEqual(getDistrictCounts(dataset.businesses), [
      { name: "Plateau du Serpent", count: 2 },
      { name: "Héron", count: 1 },
    ]);
  });
  it("ranks featured by contactability/rating", () => {
    assert.equal(getFeaturedBusinesses(dataset.businesses, 1)[0].slug, "a");
  });
  it("related = same category only", () => {
    assert.deepEqual(getRelatedBusinesses(dataset, dataset.businesses[0], 3).map((b) => b.slug), ["c"]);
  });
  it("slim shape has region + category slug + excerpt cap", () => {
    const slim = toSlimBusiness(dataset.businesses[1], 2);
    assert.equal(slim.categoryId, 2);
    assert.equal(slim.categorySlug, "banque");
    assert.equal(slim.district, "Héron");
    assert.ok(slim.region);
    const long = toSlimBusiness(business({ description: "x".repeat(300) }), null);
    assert.equal(long.descriptionExcerpt.length, 241);
    assert.ok(long.descriptionExcerpt.endsWith("…"));
  });
  it("recent falls back to last 4 when curated slugs absent", () => {
    assert.deepEqual(getRecentBusinesses(dataset.businesses).map((b) => b.slug), ["a", "b", "c"]);
  });
});

describe("French formatting (ported)", () => {
  it("formats dates in French, tolerant fallback", () => {
    assert.equal(formatDateFr("2025-02-26"), "26 février 2025");
    assert.equal(formatDateFr("not-a-date"), "not-a-date");
  });
  it("groups thousands and uses decimal comma", () => {
    assert.notEqual(formatNumberFr(10000), "10000");
    assert.equal(formatNumberFr(10000).replace(/\s/g, ""), "10000");
    assert.equal(formatRatingFr(4.7), "4,7");
    assert.equal(formatRatingFr(4), "4");
  });
  it("normalizes Djibouti phones", () => {
    assert.equal(normalizeDjiboutiPhone("0025377474163"), "25377474163");
    assert.equal(normalizeDjiboutiPhone("+(253) 21 32 80 00"), "25321328000");
    assert.equal(normalizeDjiboutiPhone("77 60 40 69"), "25377604069");
    assert.equal(normalizeDjiboutiPhone(null), null);
    assert.equal(telHref("77 60 40 69"), "tel:+25377604069");
    assert.match(whatsappHref("+25377544707"), /^https:\/\/wa\.me\/25377544707\?text=/);
    assert.equal(whatsappHref(null), null);
  });
});

describe("search normalization (re-exported core)", () => {
  it("strips accents/case", () => assert.equal(normalizeText("HÔTEL Échoppe"), "hotel echoppe"));
  it("query 'hotel' finds category Hôtel", () => {
    const items = [{ slug: "s", name: "Sheraton", category: "Hôtel", categoryId: 1, address: "", district: "", phone: null, whatsapp: null, rating: 4, reviewsCount: 1 }];
    assert.deepEqual(filterBusinesses(items, { query: "hotel" }).map((i) => i.slug), ["s"]);
  });
});

describe("plans", () => {
  it("ports ids/names/prices and differentiated features", () => {
    assert.equal(getPlanById(2).name, "Business");
    assert.equal(getPlanById(99), undefined);
    assert.ok(getPlanFeatures(getPlanById(3)).includes("Article Sponsorisés"));
    assert.ok(getPlanFeatures(getPlanById(1)).includes("5 photos"));
  });
});
