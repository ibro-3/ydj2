import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bizRow, emptyFilterState, readInitialState } from "./directory.js";

const slim = {
  slug: "fixit", name: "FIX'IT <script>alert(1)</script> & Fils",
  category: "Informatique et bureautique", categoryId: 9,
  address: "Rue de Rome", district: "Rue de Rome", region: "Djibouti",
  categorySlug: "informatique-et-bureautique",
  image: null, rating: null, reviewsCount: 0,
  phone: null, whatsapp: null, descriptionExcerpt: "x",
};

describe("bizRow (directory.js row rendering)", () => {
  it("escapes name/category/district interpolation", () => {
    const html = bizRow(slim);
    assert.ok(!html.includes("<script>alert(1)</script>"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes("FIX&#39;IT"));
    assert.ok(html.includes("&amp; Fils"));
  });
  it("omits call/WhatsApp buttons when contacts are null, never prints null", () => {
    const html = bizRow(slim);
    assert.ok(!html.includes("wa.me"));
    assert.ok(!html.includes("tel:"));
    assert.ok(!html.includes(">null<"));
    assert.ok(!html.includes("undefined"));
  });
  it("renders tel/WhatsApp actions when present", () => {
    const html = bizRow({ ...slim, phone: "77 60 40 69", whatsapp: "+25377604069" });
    assert.ok(html.includes("tel:+25377604069"));
    assert.match(html, /wa\.me\/25377604069/);
  });
  it("links to the business page and category landing", () => {
    const html = bizRow(slim);
    assert.ok(html.includes('href="/business/fixit"'));
    assert.ok(html.includes('href="/categorie/informatique-et-bureautique"'));
  });
});

describe("emptyFilterState (Tout effacer)", () => {
  it("clears the category too (original React clearAll behavior)", () => {
    const s = emptyFilterState();
    assert.equal(s.categoryId, null);
    assert.equal(s.query, "");
    assert.equal(s.district, null);
    assert.equal(s.region, null);
    assert.equal(s.contactOnly, false);
    assert.equal(s.sort, "relevance");
  });
});

describe("readInitialState (deep links)", () => {
  const data = {
    categories: [{ id: 13, name: "Hôtel" }],
    districts: [{ name: "Plateau du Serpent", count: 3 }],
    regions: ["Djibouti", "Arta", "Ali Sabieh", "Dikhil", "Obock", "Tadjourah"],
  };
  it("parses q/category/region/district/contact/sort", () => {
    const s = readInitialState(data, null, "?q=hotel&category=13&region=Arta&district=Plateau%20du%20Serpent&contact=1&sort=rating");
    assert.equal(s.query, "hotel");
    assert.equal(s.categoryId, 13);
    assert.equal(s.region, "Arta");
    assert.equal(s.district, "Plateau du Serpent");
    assert.equal(s.contactOnly, true);
    assert.equal(s.sort, "rating");
  });
  it("falls back to keyword param and ignores invalid region/sort/district", () => {
    const s = readInitialState(data, null, "?keyword=banque&region=Nowhere&sort=random&district=Inconnu");
    assert.equal(s.query, "banque");
    assert.equal(s.region, null);
    assert.equal(s.sort, "relevance");
    assert.equal(s.district, null);
  });
  it("applies the landing default category when no param is present", () => {
    const s = readInitialState(data, 13, "");
    assert.equal(s.categoryId, 13);
  });
});
