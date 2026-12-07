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
cp .env.example .env.local   # DATABASE_URL for the local MySQL below
npm run db:up                # MySQL 8 via Docker — schema + seed run automatically on a fresh volume
npm run db:seed              # (re)create tables and upsert the seed dataset; idempotent
npm run dev                  # http://localhost:3000
npm run build                # production build (pages generated from MySQL, ISR hourly)
npm run start
npm test                     # vitest — directory helpers, validation, row mapping
npm run typecheck
```

Without `DATABASE_URL` the site still renders from the bundled seed
snapshot (`db/seed-data.json`) and write endpoints answer `503` — a
demo/CI fallback only. Production must set `DATABASE_URL` (see
`.env.example`).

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

## Backend & database (MySQL)

The former Python harvest scripts are gone. Directory/blog data now lives
in **MySQL**, imported once from the harvested dataset:

- `db/schema.sql` — tables: `categories`, `businesses` (FK to categories,
  JSON columns for paragraphs/hours/socials/gallery), `posts`, plus the
  write-side tables `reviews`, `contact_messages`, `business_signups`.
- `db/seed-data.json` — the initial import snapshot (135 businesses,
  65 categories, 7 posts). `npm run db:seed` (`db/seed.mjs`) applies the
  schema and upserts it idempotently; `db/init/*.sql` is the same seed as
  SQL dumps for Docker's first-run initialization. Images/fonts stay as
  static files in `public/` (paths stored in the DB, nothing hotlinked).
- `docker-compose.yml` — MySQL 8.4 for local dev (`npm run db:up`).
  Init scripts run only on a fresh volume; use `npm run db:seed` to
  re-seed an existing database.

Server code (never imported by client components):

- `src/server/db.ts` — lazy `mysql2` pool from `DATABASE_URL` (or
  `MYSQL_*` vars), transactions, health ping.
- `src/server/data.ts` — repository: dataset reads (30 s cache, busted on
  writes), reviews, contact messages, signups. All SQL parameterized.
  With no database configured it serves the seed snapshot read-only.
- `src/server/mapping.ts` / `validation.ts` / `http.ts` — row→type
  mapping, boundary validation, and the shared API error shape.
- `src/lib/directory.ts` — pure computations (districts, featured,
  related, slim shape) over the dataset, used by pages and unit tests.

Content management is direct database editing (your MySQL client /
phpMyAdmin) — there is intentionally no admin UI yet. Static pages are
generated from MySQL at build time and refreshed hourly via ISR
(`revalidate = 3600`); `/annuaire` and the API always read fresh data.

### API

REST under `/api`, errors always `{ "error": { "code", "message" } }`:

| Endpoint | Description |
|---|---|
| `GET /api/health` | `200 {status, database}`; 503 when MySQL is unreachable |
| `GET /api/businesses?q=&categoryId=&sort=&page=&pageSize=` | Slim list, paginated (`{data, pagination}`) |
| `GET /api/businesses/[slug]` | Full business record |
| `GET/POST /api/businesses/[slug]/reviews` | Published reviews / submit one (email stored, never returned) |
| `GET /api/categories` | Categories with slug + business count |
| `GET /api/posts`, `GET /api/posts/[slug]` | Blog summaries (no body) / full article |
| `POST /api/contact` | Store a contact message |
| `POST /api/inscriptions` | Store a business signup as `pending` |

Writes validate at the boundary (422), answer 503 `DATABASE_NOT_CONFIGURED`
when no DB is set — the contact/signup forms then fall back to `mailto:`
and reviews to `localStorage`, as before. Submitted reviews update the
business's rating/count and appear immediately (`reviews.status`
supports switching to moderated publishing later).

## Vercel best practices applied

- **SSG + ISR** (`server-cache-react`, `server-parallel-nested-fetching`):
  business/blog/category pages are generated at build time from MySQL and
  revalidated hourly (`src/server/data.ts` repository +
  `src/lib/directory.ts` index computations — `js-index-maps`).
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

- **Login is still delegated**: there are no user accounts in this backend;
  the login form redirects to yellowdjibouti.com as before. Contact,
  business-signup, and review forms do persist to MySQL (see API above).
- **No admin UI / moderation**: listings are managed by editing MySQL
  directly; signups land as `pending`, reviews publish immediately, and
  there is no rate limiting yet — add moderation + throttling before
  promoting a public instance.
- **Maps**: the source site embeds a public Google Maps API key in its HTML.
  That key is intentionally **not** reused here; business pages show the
  site's static Djibouti map graphic with a "Voir sur Google Maps" link.
  Supply `NEXT_PUBLIC_GOOGLE_MAPS_KEY` from the owner to embed live maps.
- Review **counts/averages** start from the harvested baselines; new reviews
  fold into the weighted average when submitted.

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
> neumorphic superset) and `feat/neumorphism-polished` now live on `main`.
> The Python harvest scripts from that era were later replaced by the
> MySQL backend described above.
