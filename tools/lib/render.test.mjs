import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bizCard, breadcrumb, escapeHtml, footerHtml, headerHtml, renderShell, stars } from "./render.mjs";

describe("escapeHtml", () => {
  it("escapes markup characters", () => {
    assert.equal(escapeHtml(`<a href="x">&'</a>`), `&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;`);
  });
  it("tolerates null/undefined", () => {
    assert.equal(escapeHtml(null), "");
    assert.equal(escapeHtml(undefined), "");
  });
});

describe("stars (port of Stars.tsx)", () => {
  it("renders 5 icons, filled count rounded from rating, French aria label", () => {
    const html = stars(4.7);
    assert.equal((html.match(/fi-star-filled/g) || []).length, 5); // rounded 4.7 -> 5 filled? substring check below
    assert.match(html, /aria-label="Note 4,7 sur 5"/);
  });
  it("renders empty stars for 0", () => {
    const html = stars(0);
    assert.ok(!html.includes("fi-star-filled"));
    assert.equal((html.match(/fi-star"/g) || []).length, 5);
  });
});

describe("bizCard (port of BusinessCard.tsx)", () => {
  const base = {
    slug: "chez-aicha", name: "Chez Aïcha & Fils", category: "Restaurant",
    address: "Rue de Rome, Djibouti", image: "/assets/uploads/x.webp",
    rating: 4.5, reviewsCount: 12, phone: null, whatsapp: null,
    district: "Rue de Rome", region: "Djibouti", categorySlug: "restaurant", categoryId: 1,
    descriptionExcerpt: "x",
  };
  it("links to /business/<slug> and escapes the name", () => {
    const html = bizCard(base);
    assert.match(html, /href="\/business\/chez-aicha"/);
    assert.ok(html.includes("Chez Aïcha &amp; Fils"));
    assert.ok(!html.includes("Chez Aïcha & Fils<"));
  });
  it("falls back to building placeholder without image", () => {
    assert.ok(bizCard({ ...base, image: null }).includes("fi-building"));
  });
});

describe("breadcrumb (Bootstrap breadcrumb)", () => {
  it("renders breadcrumb-item entries with aria-current on the last", () => {
    const html = breadcrumb([
      { label: "Accueil", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Article & Cie" },
    ]);
    assert.match(html, /class="breadcrumb"/);
    assert.match(html, /breadcrumb-item/);
    assert.match(html, /aria-current="page"/);
    assert.ok(html.includes("Article &amp; Cie"));
  });
});

describe("header/footer partials", () => {
  it("header has nav toggle wired to main-nav and theme toggle", () => {
    const html = headerHtml();
    assert.match(html, /class="nav-toggle"/);
    assert.match(html, /aria-controls="main-nav"/);
    assert.match(html, /id="theme-toggle"/);
    assert.match(html, /href="\/tarif"/);
  });
  it("footer has contact links", () => {
    const html = footerHtml();
    assert.match(html, /mailto:support@yellowdjibouti\.com/);
    assert.match(html, /href="\/business\/opentek-sarl"/);
  });
  it("footer is a single row without social links", () => {
    const html = footerHtml();
    assert.match(html, /class="footer-row"/);
    assert.ok(!html.includes("footer-top"));
    assert.ok(!html.includes("footer-bottom"));
    assert.ok(!html.includes("social-btn"));
    assert.ok(!html.includes("linkedin.com"));
    assert.ok(!html.includes("facebook.com"));
    assert.ok(!html.includes("x.com/yellowdjibouti"));
  });
});

describe("renderShell", () => {
  const html = renderShell({
    title: "Titre | yellowdjibouti",
    description: "Desc",
    canonical: "https://yellowdjibouti.com/annuaire",
    body: "<p>corps</p>",
  });
  it("is a full document with title + canonical", () => {
    assert.match(html, /^<!doctype html>/i);
    assert.match(html, /<title>Titre \| yellowdjibouti<\/title>/);
    assert.match(html, /<link rel="canonical" href="https:\/\/yellowdjibouti\.com\/annuaire"/);
  });
  it("inlines the theme init (ydj-theme) before stylesheets", () => {
    const initIdx = html.indexOf("ydj-theme");
    const cssIdx = html.indexOf("bootstrap.min.css");
    assert.ok(initIdx > -1 && cssIdx > -1 && initIdx < cssIdx);
  });
  it("loads Bootstrap CSS before custom.css", () => {
    assert.ok(html.indexOf("bootstrap.min.css") < html.indexOf("custom.css"));
    assert.ok(html.indexOf("finder-icons.css") < html.indexOf("custom.css"));
  });
  it("has skip link, main landmark, footer, whatsapp float", () => {
    assert.match(html, /class="skip-link" href="#contenu"/);
    assert.match(html, /<main class="page-main" id="contenu">/);
    assert.match(html, /class="whatsapp-float"/);
  });
  it("omits whatsapp float when requested (business pages)", () => {
    const biz = renderShell({ title: "t", body: "", omitWhatsAppFloat: true });
    assert.ok(!biz.includes("whatsapp-float"));
  });
});
