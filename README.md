# Yellow Djibouti — Next.js + TypeScript replica

A full TypeScript replica of [yellowdjibouti.com](https://yellowdjibouti.com/)
(French local business directory for Djibouti), rebuilt with **Next.js App
Router** following the `@vercel-react-best-practices` guidelines. All public
assets (logos, hero/CTA imagery, category icons, business & blog images,
Finder icon font) were pulled from the live site at the owner's request and
are served locally from `public/` — nothing is hotlinked at runtime.

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (155 static pages)
npm run start
npm test           # vitest — directory search/filter logic
npm run typecheck
```

## Routes

| Route | Source page | Notes |
|---|---|---|
| `/` | `yellowdjibouti.com/` | Hero search (+ city picker), category tiles + "Plus" dropdown, featured carousel, registration CTA, recently-registered list |
| `/annuaire?q=&category=` | `/annuaire`, `/controller/search`, `/controller/liste_search` | Live keyword/category filtering over all 135 businesses, "Voir plus d'entreprises" pagination (20 at a time, as on the source) |
| `/business/[slug]` | `/detail/[slug]` | All 135 business pages (SSG): share buttons, rating, description paragraphs, contacts (phone/WhatsApp/email/website), map card, review form, related businesses |
| `/[slug]` | root business URLs such as `/sheraton-djibouti-hotel` | Redirects known business slugs to `/business/[slug]` |
| `/apropos` | `/apropos` | Values + platform experience |
| `/blog`, `/blog/[slug]` | `/blog`, `/blog/detail/[id]/[slug]` | All 7 posts with full article bodies |
| `/contact` | `/contact` | Contact cards + message form |
| `/tarif` | `/tarif` | Basique (gratuit) · Business (10 000 FDJ/an) · En Vedette (5 000 FDJ/mois) |
| `/loginpage` | `/loginpage` | Login form UI |
| `/welcome/inscription_annuaire/[plan]` | `/welcome/inscription_annuaire/1…3` | Business signup form per plan |

## Data & assets (`scripts/`)

`scripts/harvest.py` crawls the public site (homepage category icons,
`/annuaire` including the `/annuaire/load_more` endpoint for all 135
businesses, each `/detail/[slug]` for contacts/rating, `/blog` + article
bodies), downloads every image/font locally, extracts the Finder icon CSS
(`src/styles/finder-icons.css`), and emits typed data:

- `src/data/businesses.json` — 135 businesses (`Business` in `src/lib/types.ts`)
- `src/data/categories.json` — 65 categories (41 with icons)
- `src/data/posts.json` — 7 blog posts with sanitized `contentHtml`

`scripts/repair.py`, `scripts/repair_blog.py`, and
`scripts/repair_descriptions.py` are one-off retries/enrichment passes used
after the first harvest (transient SSL failures, accented URLs, description
paragraphs). Re-running the harvest regenerates the data and assets.

## Vercel best practices applied

- **SSG everywhere** (`server-cache-react`, `server-parallel-nested-fetching`):
  business/blog/plan pages are generated in parallel at build time from
  module-level index maps (`src/lib/data.ts` — `js-index-maps`).
- **Minimal client serialization** (`server-serialization`): the directory
  explorer receives only a slim shape (`SlimBusiness` — excerpt, not the full
  description); full records stay server-side.
- **Bundle discipline** (`bundle-barrel-imports`, `bundle-dynamic-imports`):
  direct imports only; the carousel is a small client island around
  server-rendered cards; icon font is one extracted CSS file over local fonts.
- **Re-render discipline** (`rerender-derived-state-no-effect`,
  `rerender-memo`-style server components): the hero search button label is
  derived during render; filtering is memoized with `useMemo`.
- **Rendering**: local `next/image` everywhere (no hotlinks), ternary
  conditionals, clamped text, lazy below-fold imagery by default.

## Known limitations (by design)

- **Forms are UI-only**: login, business signup, contact, and review forms
  validate and confirm locally but do not POST to the current PHP backend
  (`/controller/send_email`, `/controller/addEntreprise`, …). Wiring them to
  a new API is the natural next step.
- **Maps**: the source site embeds a public Google Maps API key in its HTML.
  That key is intentionally **not** reused here; business pages show the
  site's static Djibouti map graphic with a "Voir sur Google Maps" link.
  Supply `NEXT_PUBLIC_GOOGLE_MAPS_KEY` from the owner to embed live maps.
- Review **counts/averages** are harvested from the source pages; new reviews
  submitted through the demo form are not persisted.

## Neumorphism + dark-mode branch (`feat/neumorphism-dark-mode`)

This branch restyles the replica as a neumorphic design system variant:

- **Tokens** (`src/app/globals.css`): stone surfaces (`#E7E5E4` light /
  `#23242B` dark), dual-shadow raised (`--shadow-sm`) and inset (`--neu-in`)
  treatments, brand yellow `#E6A700/#FDB813` retained for filled CTAs,
  teal `#006666` (light) / `#5EEAD4` (dark) as interactive primary.
- **Theme toggle** top-right in the header (`src/components/ThemeToggle.tsx`):
  persisted to `localStorage["ydj-theme"]`, falls back to
  `prefers-color-scheme`, applied before first paint by an inline script in
  `src/app/layout.tsx` (no FOUC), updates `meta[name=theme-color]`.
- **Type**: Space Mono display + JetBrains Mono numerals via `next/font`
  (body copy stays a humanist sans for readability).
- **UX/QoL** (Web Interface Guidelines): skip link, `scroll-margin-top` for
  anchored sections under the fixed header, `:focus-within` rings on search
  wells, directory filters synced to the URL (shareable + Back-button safe),
  carousel prev/pause/next controls, ≥44px hit areas, `touch-action:
  manipulation`, reduced-motion handling, `content-visibility` on directory
  rows, French `Intl` date/number formatting (`src/lib/format.ts`).

> **Polished successor (this branch, `feat/neumorphism-polished`):** ports the
> design-reset branch's directory task features and SEO layer (row contact
> actions, district/contact/sort filters, category landings, sitemap/robots,
> JSON-LD, sticky detail action bar, gallery photos, differentiated plans)
> and fixes the measured neu defects: split primary text/fill tokens (dark
> `.btn-blue` was ≈1.8:1), `--border-strong` control boundaries, solid
> non-blurred header, proper light/dark logo swap instead of an invert
> filter, smaller mobile shadow radii, Space Mono scoped to h1/h2. The
> original `feat/neumorphism-dark-mode` ref is left untouched as rollback.
>
> **All branches merged into `main`:** `feat/neumorphism-dark-mode`,
> `fix/design-reset` (flat warm variant — superseded by the polished
> neumorphic superset, its data scripts retained) and
> `feat/neumorphism-polished` now live on `main`.
