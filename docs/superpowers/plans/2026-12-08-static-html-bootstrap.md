# Static HTML/CSS/Bootstrap Conversion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the Next.js 15/React/MySQL Yellow Djibouti directory into a dependency-free static site (HTML/CSS/Bootstrap 5.3.3 + vanilla JS) generated into `dist/` from `db/seed-data.json`, preserving all routes, copy, and behavior.

**Architecture:** A Node stdlib-only generator (`tools/build-site.mjs`) ports the pure logic from `src/lib/*` (directory computations, French slugify/format, regions, search), renders templated pages (`templates/*.html` + `tools/lib/render.mjs` partials), copies `public/assets|fonts` into `dist/`, and emits `assets/data/directory.json`, `sitemap.xml`, `robots.txt`. Browser interactivity is vanilla JS modules in `assets/js/` porting the React client components 1:1.

**Tech Stack:** Node ≥20 (built-in `node:test`), Bootstrap 5.3.3 vendored, no npm dependencies.

**Spec:** Conversation plan approved by user ("go with recommendations" → "proceed"), 2026-12-08. Approaches: A generator (chosen), B hand-written+runtime JSON (rejected: SEO/file://), C next-export (rejected: React bundles).

## Global Constraints

- Node ≥20, zero npm dependencies; tests via `node --test`.
- Preserve French copy, URLs (directory-index pages), `HOME_CATEGORY_NAMES` order, featured scoring (WhatsApp +3, phone +1, website +1, rating ≥4 +2, ≥3 reviews +1; top 8), related = same category first 3, excerpt 240 chars + `…`, `tel:`/`wa.me` href formats.
- All text/attribute slots HTML-escaped; only blog `contentHtml` raw.
- Replicate quirks faithfully (home Plus lists all 60 non-home categories incl. inactive).
- Images/fonts byte-identical copies; `<img loading="lazy">` except hero/logo `fetchpriority="high"`.
- `dist/` gitignored; deployed at domain root (absolute `/assets/...` paths).
- Bootstrap 5.3.3 loaded before `custom.css`; custom collisions (`.container`, `.btn*`, `.text-muted`) deliberately redefined after Bootstrap; templates use `yd-container` wrapper.

## Review Focus

1. Accented queries: "hotel" must find "Hôtel" (normalization parity).
2. Names with `&`/`'` escaped in generated HTML and JS-rendered rows.
3. Bootstrap collision regressions in dark mode.
4. Null phone/email/website/image/rating omitted, never printed as "null".
5. `/annuaire?category=&region=` deep links land pre-filtered.

---

### Task 1: Generator core + data ports

**Files:**
- Create: `tools/lib/data.mjs`
- Test: `tools/lib/data.test.mjs`

**Interfaces:**
- Produces: `slugifyFr(v)`, `normalizeText(v)`, `getBusinessRegion(b)`, `deriveDistrict(address)`, `getBusinessDistrict(b)`, `toSlimBusiness(b, categories)`, `businessCategoryId(categories, b)`, `countByCategoryId(ds, id)`, `getActiveCategories(ds)`, `getRelatedBusinesses(ds, b, n=3)`, `HOME_CATEGORY_NAMES`, `getHomeCategories(cats)`, `getOtherCategories(cats)`, `getFeaturedBusinesses(biz, n=8)`, `getCategorySlug(name)`, `getCategoryBySlug(cats, slug)`, `getDistrictCounts(ds)`, `formatNumberFr`, `formatRatingFr`, `formatDateFr`, `telHref`, `whatsappHref`, `REGIONS`, `CATEGORY_GROUPS`, `getCategoryGroup(name)`, `loadDataset()`.

- [ ] Write failing tests ported from `directory.test.ts`, `format.test.ts`, `search.test.ts` (normalization), `regions` behavior
- [ ] Run `node --test tools/lib/data.test.mjs` — expect FAIL (module missing)
- [ ] Implement `tools/lib/data.mjs` porting `src/lib/directory.ts`, `taxonomy.ts`, `regions.ts`, `format.ts`
- [ ] Run tests — expect PASS

### Task 2: CSS + shared shell

**Files:**
- Create: `assets/css/custom.css` (from `src/app/globals.css`, collisions renamed), `assets/css/finder-icons.css`, `assets/vendor/bootstrap/css/bootstrap.min.css`, `assets/vendor/bootstrap/js/bootstrap.bundle.min.js`, `tools/lib/render.mjs`, `assets/js/theme.js`, `assets/js/header.js`, `assets/js/reveal.js`
- Test: `tools/lib/render.test.mjs`

**Interfaces:**
- Consumes: Task 1 formatters.
- Produces: `escapeHtml`, `renderShell({title, description, canonical, body, scripts})`, `stars(rating, size)`, `bizCard(b)`, `breadcrumb(items)`.

- [ ] Write failing render test: shell contains doctype/title/canonical/theme-init; stars(4) renders 4 filled; escapeHtml escapes `&<>"'`
- [ ] Run test — expect FAIL
- [ ] Vendor Bootstrap 5.3.3; derive custom.css; implement render.mjs + theme/header/reveal JS (ports of `ThemeToggle.tsx`, inline init from `layout.tsx`, `Header.tsx` nav toggle, `Reveal.tsx`)
- [ ] Run tests — expect PASS; serve a stub page and eyeball light/dark at 375px + desktop

### Task 3: Static pages

**Files:**
- Create: `templates/{home,apropos,tarif,contact,login,inscription,404,redirect}.html`, `assets/js/hero.js`, `assets/js/featured.js`, `assets/js/forms.js`
- Modify: `tools/build-site.mjs` (entry: load dataset, render static routes)

**Interfaces:**
- Consumes: Task 1 (`getHomeCategories`, `getOtherCategories`, `getFeaturedBusinesses(·,8)`, `getRecentBusinesses` equivalent ordering, `PLANS` ported inline), Task 2 shell/partials.
- Produces: `dist/index.html`, `apropos/`, `tarif/`, `contact/`, `loginpage/`, `welcome/inscription_annuaire/{1,2,3}/`, `404.html`, 135 × `<slug>/index.html` redirect stubs.

- [ ] Port markup from `src/app/page.tsx`, `apropos`, `tarif`, `contact`, `loginpage`, `welcome/.../[plan]`; hero.js ports `HomeHero.tsx` (2800ms roll, snap, GET `/annuaire?q=&region=`); featured.js ports `FeaturedCarousel.tsx` (4000ms, pause on hover/focus, reduced-motion); forms.js mailto parity from `ContactForm.tsx`/`AuthForms.tsx` with empty `ENDPOINTS` config; login redirects to `https://yellowdjibouti.com/loginpage/`.
- [ ] Run `node tools/build-site.mjs` then `node --test tools/` — build exits 0, tests pass; smoke-serve `dist/` and click home → annuaire link, tarif → inscription

### Task 4: Directory (annuaire + categories)

**Files:**
- Create: `templates/{annuaire,category}.html`, `assets/js/directory.js`, `assets/js/directory-core.mjs`
- Test: `assets/js/directory-core.test.mjs`
- Modify: `tools/build-site.mjs` (emit `dist/assets/data/directory.json`, 41 category pages)

**Interfaces:**
- Consumes: Task 1 slim/district/group computations; `filterBusinesses(list, {query, categoryId, district, region, contactOnly, sort})` ported from `src/lib/search.ts` — shared by browser + tests.
- Produces: `dist/annuaire/index.html`, `dist/categorie/<slug>/index.html` ×41, `dist/assets/data/directory.json` `{businesses, categories, districts}`.

- [ ] Write failing core tests from `search.test.ts` incl. "hotel"→"Hôtel", sort relevance/rating/az, contactOnly, region
- [ ] Run tests — expect FAIL
- [ ] Implement core + explorer UI (PAGE_SIZE 20, URLSearchParams init `q,category,category_id,district,region,contact,sort`, replaceState sync, debounced query, escaped row rendering)
- [ ] Run tests PASS; serve and verify deep links + filters + load-more

### Task 5: Business pages

**Files:**
- Create: `templates/business.html`, `assets/js/reviews.js`
- Modify: `tools/build-site.mjs`

**Interfaces:**
- Consumes: Task 1 (`getRelatedBusinesses`, category slug, formatters), Task 2 (`stars`, `bizCard`).
- Produces: `dist/business/<slug>/index.html` ×135 with LocalBusiness+Breadcrumb JSON-LD (`\u003c`-escaped), gallery, hours/socials, share row, review summary, related; `reviews.js` persists to `localStorage["ydj-reviews-<slug>"]`.

- [ ] Port `src/app/business/[slug]/page.tsx` + `ReviewForm.tsx` behavior (localStorage fallback becomes primary; initial reviews empty from seed)
- [ ] Build; assert 135 files; serve one business with/without contacts, submit review, reload — persists in-browser

### Task 6: Blog

**Files:**
- Create: `templates/{blog-index,blog-post}.html`
- Modify: `tools/build-site.mjs`

**Interfaces:**
- Produces: `dist/blog/index.html`, `dist/blog/<slug>/index.html` ×7 (raw `contentHtml`).

- [ ] Port `src/app/blog/**`; build; assert 7 posts + meta titles match source

### Task 7: Forms completion

**Files:**
- Modify: `assets/js/forms.js`, templates for contact/inscription/login

**Interfaces:**
- Consumes: Task 3 forms.js skeleton.

- [ ] Field/validation parity with `src/server/validation.ts` + source components (contact: name/email/subject/message; inscription: business_name/category_id/phone/email/website/address/description + plan); `ENDPOINTS` POST JSON when set
- [ ] Serve: each form opens correct `mailto:` with prefilled subject/body; invalid input blocked with FR messages

### Task 8: Verification gate

**Files:**
- Create: `tools/check-links.mjs`
- Modify: `tools/build-site.mjs` (emit `sitemap.xml` 189 URLs + `robots.txt` always)

**Interfaces:**
- Produces: `npm run check` — page counts (135 business, 41 category, 7 blog, 3 inscription, 135 stubs, 7 static, 404), sitemap 189, zero unresolved local refs, zero `/api/` or `_next/` refs.

- [ ] Write check-links; run build + check — expect PASS
- [ ] Serve `dist/`; visual pass home/annuaire/business/blog/tarif mobile+desktop vs current site

### Task 9: Cutover

**Files:**
- Move: `public/assets → assets/media`, `public/fonts → assets/fonts`
- Delete: `src/`, `db/`, `docker-compose.yml`, `next.config.ts`, `tsconfig*.json`, `vitest.config.ts`, `next-env.d.ts`, `.env.example`
- Modify: `package.json` (scripts build/serve/test/check, no deps), `README.md`, `.gitignore` (+`dist/`)

- [ ] Point build asset source at `assets/media|fonts`; rebuild; diff `dist/` file list vs pre-move — identical
- [ ] Delete Next/MySQL stack; rewrite README (build, content-edit workflow via seed JSON, root-deploy note, forms endpoint config)
- [ ] Final: `npm run build && npm run check && node --test tools/ assets/js/` all pass; serve smoke test
