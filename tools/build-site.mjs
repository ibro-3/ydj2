// Static site generator: db/seed-data.json + templates (tools/lib/pages.mjs)
// -> dist/ (plain HTML/CSS/JS + Bootstrap). Node stdlib only, no dependencies.
// Run: node tools/build-site.mjs   (or: npm run build)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadDataset, PLANS, SITE_URL } from "./lib/data.mjs";
import { escapeHtml, renderShell } from "./lib/render.mjs";
import {
  aproposBody, contactBody, homeBody, inscriptionBody, loginBody, notFoundBody, tarifBody,
} from "./lib/pages.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
// Media/font sources. Task 9 (cutover) moves these from public/ to assets/.
const MEDIA_SRC = path.join(ROOT, "public", "assets");
const FONTS_SRC = path.join(ROOT, "public", "fonts");

let pageCount = 0;

function writeFile(relPath, content) {
  const dest = path.join(DIST, relPath);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, content);
  pageCount += 1;
}

/** Render a full document and write it as <route>/index.html */
function writePage(route, opts) {
  const html = renderShell(opts);
  const rel = route === "/" ? "index.html" : `${route.replace(/^\//, "")}/index.html`;
  writeFile(rel, html);
}

function redirectPage(business) {
  const target = `/business/${business.slug}`;
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Redirection — ${escapeHtml(business.name)} | yellowdjibouti</title>
<meta http-equiv="refresh" content="0; url=${escapeHtml(target)}">
<link rel="canonical" href="${SITE_URL}${escapeHtml(target)}">
</head>
<body>
<p>Redirection vers <a href="${escapeHtml(target)}">${escapeHtml(business.name)}</a>…</p>
</body>
</html>
`;
}

function copyAssets() {
  const excludeTests = { filter: (src) => !src.endsWith(".test.mjs") };
  // Hand-authored site assets (assets/ -> dist/assets/)
  cpSync(path.join(ROOT, "assets", "css"), path.join(DIST, "assets", "css"), { recursive: true });
  cpSync(path.join(ROOT, "assets", "js"), path.join(DIST, "assets", "js"), { recursive: true, ...excludeTests });
  cpSync(path.join(ROOT, "assets", "vendor"), path.join(DIST, "assets", "vendor"), { recursive: true });
  // Harvested media + icon fonts (public/ -> dist/)
  if (existsSync(MEDIA_SRC)) cpSync(MEDIA_SRC, path.join(DIST, "assets"), { recursive: true });
  if (existsSync(FONTS_SRC)) cpSync(FONTS_SRC, path.join(DIST, "fonts"), { recursive: true });
}

function main() {
  const dataset = loadDataset();
  rmSync(DIST, { recursive: true, force: true });
  mkdirSync(DIST, { recursive: true });
  copyAssets();

  // Home
  writePage("/", {
    canonical: `${SITE_URL}/`,
    body: homeBody(dataset),
    scripts: [
      { src: "/assets/js/hero.js" },
      { src: "/assets/js/featured.js" },
      { src: "/assets/js/plus.js" },
    ],
  });

  // Static pages
  writePage("/apropos", {
    title: "A Propos | yellowdjibouti",
    description: "Yellow Djibouti est une plateforme de recherche B2B et B2C pour les entreprises et les services professionnels à Djibouti.",
    canonical: `${SITE_URL}/apropos`,
    body: aproposBody(),
  });
  writePage("/tarif", {
    title: "Tarifs — Ajouter Mon Business | yellowdjibouti",
    description: "Inscrivez gratuitement votre entreprise sur Yellow Djibouti. Forfaits Basique (gratuit), Business (10 000 FDJ/an) et En Vedette (5 000 FDJ/mois).",
    canonical: `${SITE_URL}/tarif`,
    body: tarifBody(),
  });
  writePage("/contact", {
    title: "Contact | yellowdjibouti",
    description: "Contactez Yellow Djibouti : support@yellowdjibouti.com · (+253) 77 60 40 69",
    canonical: `${SITE_URL}/contact`,
    body: contactBody(),
    scripts: [{ src: "/assets/js/forms.js" }],
  });
  writePage("/loginpage", {
    title: "Connexion | yellowdjibouti",
    body: loginBody(),
    scripts: [{ src: "/assets/js/forms.js" }],
  });

  // Inscription per plan (welcome/inscription_annuaire/<id>)
  const categoryOptions = dataset.categories.map((c) => ({ id: c.id, name: c.name }));
  for (const plan of PLANS) {
    writePage(`/welcome/inscription_annuaire/${plan.id}`, {
      title: `Inscription — Forfait ${plan.name} | yellowdjibouti`,
      body: inscriptionBody(plan, categoryOptions),
      scripts: [{ src: "/assets/js/forms.js" }],
    });
  }

  // 404 (static hosts serve this at the root; directory hosts fall back to it)
  writeFile("404.html", renderShell({ body: notFoundBody() }));

  // Root-slug redirects: /<slug> -> /business/<slug> (replaces src/app/[slug])
  for (const business of dataset.businesses) {
    writeFile(`${business.slug}/index.html`, redirectPage(business));
  }

  console.log(`Built ${pageCount} pages into dist/ (${dataset.businesses.length} businesses, ${dataset.categories.length} categories, ${dataset.posts.length} posts)`);
}

main();
