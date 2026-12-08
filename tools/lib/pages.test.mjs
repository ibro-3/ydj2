import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { businessBody, homeBody } from "./pages.mjs";

const tricky = {
  slug: "fixit",
  name: "FIX'IT <script>alert(1)</script> & Fils",
  description: "Desc </script> en gras",
  paragraphs: ["Para <b>gras</b> & suite"],
  category: "Informatique et bureautique",
  address: "Rue <dangereuse>",
  phone: null, whatsapp: null, email: null, website: null,
  rating: null, reviewsCount: 0, image: null,
  district: "Plateau", hours: [], socials: {}, gallery: [], coords: null,
};

describe("businessBody escaping + null omission (final-review regression tests)", () => {
  const html = businessBody(tricky, []);
  it("escapes the business name everywhere it is interpolated as HTML", () => {
    assert.ok(!html.includes("<script>alert(1)</script>"));
    assert.ok(html.includes("&lt;script&gt;"));
    assert.ok(html.includes("FIX&#39;IT"));
  });
  it("never prints null/undefined for missing fields", () => {
    assert.ok(!html.includes(">null<"));
    assert.ok(!html.includes("undefined"));
    assert.ok(!html.includes("NaN"));
  });
  it("omits contact actions and gallery when data is absent", () => {
    assert.ok(!html.includes("Appeler-Nous"));
    assert.ok(!html.includes("wa.me"));
    assert.ok(!html.includes("gallery-main"));
    assert.ok(!html.includes("mailto:null"));
  });
  it("escapes JSON-LD </script> breakouts and stays parseable", () => {
    assert.ok(!html.includes("Desc </script>"));
    const m = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s);
    assert.ok(m, "ld+json block present");
    const parsed = JSON.parse(m[1]);
    assert.equal(parsed.name, tricky.name);
    assert.equal(parsed.description, tricky.description);
  });
  it("renders contact actions when phone/website/email exist", () => {
    const full = businessBody(
      { ...tricky, phone: "77 60 40 69", whatsapp: "+25377604069", email: "a@b.dj", website: "https://example.com" },
      [],
    );
    assert.ok(full.includes("tel:+25377604069"));
    assert.match(full, /wa\.me\/25377604069/);
    assert.ok(full.includes("mailto:a@b.dj"));
    assert.ok(full.includes("https://example.com"));
  });
});

describe("homeBody with an empty dataset", () => {
  it("renders sections without throwing", () => {
    const html = homeBody({ businesses: [], categories: [], posts: [] });
    assert.ok(html.includes("Catégories populaires"));
    assert.ok(!html.includes("undefined"));
  });
});
