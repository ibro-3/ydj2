import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { blogPostBody, businessBody, homeBody } from "./pages.mjs";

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

describe("businessBody Bootstrap dynamic components", () => {
  const withImage = {
    ...tricky, image: "/assets/uploads/x.webp",
    gallery: ["/assets/uploads/y.webp"],
  };
  const html = businessBody(withImage, []);
  it("gallery opens a Bootstrap modal lightbox", () => {
    assert.ok(html.includes('data-bs-toggle="modal"'));
    assert.ok(html.includes('data-bs-target="#bizGalleryModal"'));
    assert.ok(html.includes('id="bizGalleryModal"'));
    assert.ok(html.includes('data-img="/assets/uploads/x.webp"'));
    assert.ok(html.includes('data-img="/assets/uploads/y.webp"'));
  });
  it("renders a Bootstrap toast for review feedback", () => {
    assert.ok(html.includes('id="reviewToast"'));
    assert.ok(html.includes("toast"));
  });
  it("omits modal and gallery triggers when there is no image", () => {
    const bare = businessBody(tricky, []);
    assert.ok(!bare.includes('id="bizGalleryModal"'));
    assert.ok(!bare.includes('data-bs-toggle="modal"'));
  });
});

describe("homeBody Bootstrap dropdowns", () => {
  const html = homeBody({ businesses: [], categories: [], posts: [] });
  it("Plus and city picker use Bootstrap dropdowns", () => {
    assert.ok(html.includes('data-bs-toggle="dropdown"'));
    assert.ok(html.includes("dropdown-menu"));
    assert.ok(html.includes('id="plus-toggle"'));
  });
});

describe("blogPostBody plain-text paragraph splitting", () => {
  const base = {
    slug: "x", title: "Titre", category: "Cat", author: "Aut",
    date: "2025-01-01", dateISO: "2025-01-01", image: null,
  };
  it("splits blank-line separated text into paragraphs", () => {
    const html = blogPostBody({ ...base, contentHtml: "Premier paragraphe.\n\nDeuxième paragraphe." });
    assert.ok(html.includes("<p>Premier paragraphe.</p>"));
    assert.ok(html.includes("<p>Deuxième paragraphe.</p>"));
  });
  it("splits single-newline (CRLF) segments into paragraphs", () => {
    const html = blogPostBody({ ...base, contentHtml: "Titre de section\r\nCorps du texte.\r\nSuite du paragraphe." });
    assert.ok(html.includes("<p>Corps du texte.</p>"));
    assert.ok(html.includes("<p>Suite du paragraphe.</p>"));
  });
  it("splits multi-space runs (no-newline harvest) but not spacing before a colon", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "Alpha   : pas une coupure. Suite.    Nouveau paragraphe.",
    });
    assert.ok(html.includes("<p>Nouveau paragraphe.</p>"));
    assert.ok(!html.includes("<p>Alpha</p>"));
  });
  it("leaves already-tagged HTML content untouched", () => {
    const html = blogPostBody({ ...base, contentHtml: "<p>Déjà en HTML</p>" });
    assert.ok(html.includes("<p>Déjà en HTML</p>"));
    assert.ok(!html.includes("<p><p>"));
  });
  it("escapes plain-text paragraph content", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "A < B & C sont comparés ici dans cette phrase.\n\nD > E est aussi vrai dans cette autre longue phrase.",
    });
    assert.ok(html.includes("<p>A &lt; B &amp; C sont comparés ici dans cette phrase.</p>"));
    assert.ok(html.includes("<p>D &gt; E est aussi vrai dans cette autre longue phrase.</p>"));
  });
});

describe("blogPostBody heading bolding + entity decoding", () => {
  const base = {
    slug: "x", title: "Titre", category: "Cat", author: "Aut",
    date: "2025-01-01", dateISO: "2025-01-01", image: null,
  };
  it("bolds numbered headings and short standalone headings", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "1. Un Emplacement Stratégique\n\nCorps du texte avec plusieurs mots ici pour la suite.\n\nConclusion",
    });
    assert.ok(html.includes("<p><strong>1. Un Emplacement Stratégique</strong></p>"));
    assert.ok(html.includes("<p><strong>Conclusion</strong></p>"));
    assert.ok(!html.includes("<strong>Corps du texte"));
  });
  it("does not bold short sentences or colon lead-ins", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "Un cadre juridique amélioré.\n\nAssurez-vous que votre profil inclut :",
    });
    assert.ok(!html.includes("<strong>"));
  });
  it("does not bold long paragraphs without final punctuation", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "Texte assez long qui dépasse la limite des huit mots fixés pour un titre",
    });
    assert.ok(!html.includes("<strong>"));
  });
  it("decodes &nbsp; artifacts instead of rendering them literally", () => {
    const html = blogPostBody({ ...base, contentHtml: "Alpha paragraphe.\n\n&nbsp;\n\nBeta paragraphe." });
    assert.ok(html.includes("<p>Alpha paragraphe.</p>"));
    assert.ok(html.includes("<p>Beta paragraphe.</p>"));
    assert.ok(!html.includes("&nbsp;"));
    assert.ok(!html.includes("&amp;nbsp;"));
  });
  it("does not bold lowercase or dangling fragments", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "les petites entreprises\n\nMahamoud Ibrahim est le fondateur de\n\nCorps du texte.",
    });
    assert.ok(!html.includes("<strong>les petites"));
    assert.ok(!html.includes("<strong>Mahamoud"));
  });
  it("does not bold the author byline", () => {
    const html = blogPostBody({
      ...base,
      contentHtml: "Par Mahamoud Ibrahim, Fondateur Agence\n\nCorps du texte.",
    });
    assert.ok(!html.includes("<strong>Par Mahamoud"));
  });
});

describe("homeBody with an empty dataset", () => {
  it("renders sections without throwing", () => {
    const html = homeBody({ businesses: [], categories: [], posts: [] });
    assert.ok(html.includes("Catégories populaires"));
    assert.ok(!html.includes("undefined"));
  });
});
