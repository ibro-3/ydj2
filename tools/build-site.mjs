// Static site generator: data/seed-data.json + tools/lib/pages.mjs
// -> dist/ (plain HTML/CSS/JS + Bootstrap). Node stdlib only, no dependencies.
// Run: node tools/build-site.mjs   (or: npm run build)
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  businessCategoryId, CATEGORY_GROUP_ORDER, countByCategoryId, getActiveCategories,
  getCategoryGroup, getCategorySlug, getCategoryStats, getDistrictCounts, getRelatedBusinesses,
  loadDataset, PLANS, REGIONS, SITE_URL, toSlimBusiness,
} from "./lib/data.mjs";
import { escapeHtml, renderShell } from "./lib/render.mjs";
import {
  annuaireBody, aproposBody, blogIndexBody, blogPostBody, businessBody, categoryBody,
  contactBody, homeBody, inscriptionBody, loginBody, notFoundBody, tarifBody,
} from "./lib/pages.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
// Media/font sources (copied verbatim into dist/).
const MEDIA_SRC = path.join(ROOT, "assets", "media");
const FONTS_SRC = path.join(ROOT, "assets", "fonts");

let pageCount = 0;

function writeFile(relPath, content, countIt = true) {
  const dest = path.join(DIST, relPath);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, content);
  if (countIt) pageCount += 1;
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
  // Harvested media + icon fonts (assets/media|fonts -> dist/)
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

  // Directory dataset for the client explorer (slim shape, same as before)
  const activeCategories = getActiveCategories(dataset);
  const directoryData = {
    businesses: dataset.businesses.map((b) => toSlimBusiness(b, businessCategoryId(dataset.categories, b))),
    categories: activeCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: getCategorySlug(c.name),
      group: getCategoryGroup(c.name),
      count: countByCategoryId(dataset, c.id),
    })),
    districts: getDistrictCounts(dataset.businesses),
    groups: CATEGORY_GROUP_ORDER,
    regions: REGIONS,
  };
  writeFile("assets/data/directory.json", JSON.stringify(directoryData), false);

  // Annuaire (explorer initialised from URL params by directory.js)
  writePage("/annuaire", {
    title: "Moteur de recherche d'entreprises à Djibouti | yellowdjibouti",
    description: "Trouvez une entreprise à Djibouti : hôtels, restaurants, cliniques, banques, services B2B et plus. Adresses, avis, photos et coordonnées directes.",
    canonical: `${SITE_URL}/annuaire`,
    body: annuaireBody(dataset.businesses.length),
    scripts: [{ src: "/assets/js/directory.js", module: true }],
  });

  // Category landings for ALL 65 categories (final-review fix: the 24 empty
  // ones previously 404'd from the homepage "Plus" dropdown, which lists
  // every non-home category). Empty landings show the designed zero-result
  // explorer state. The sitemap still lists only active categories.
  for (const category of dataset.categories) {
    const stats = getCategoryStats(dataset, category.id);
    const slug = getCategorySlug(category.name);
    writePage(`/categorie/${slug}`, {
      title: `${category.name} à Djibouti | yellowdjibouti`,
      description: `Trouvez les meilleures entreprises dans la catégorie ${category.name} à Djibouti : ${stats.count} établissements avec adresses, avis et contact direct WhatsApp, téléphone et email.`,
      canonical: `${SITE_URL}/categorie/${slug}`,
      body: categoryBody(category, stats),
      scripts: [{ src: "/assets/js/directory.js", module: true }],
    });
  }

  // Business detail pages
  for (const business of dataset.businesses) {
    const canonical = `${SITE_URL}/business/${business.slug}`;
    writePage(`/business/${business.slug}`, {
      title: `${business.name} | yellowdjibouti`,
      description: business.description.slice(0, 160),
      canonical,
      body: businessBody(business, getRelatedBusinesses(dataset, business, 3)),
      omitWhatsAppFloat: true,
      scripts: [{ src: "/assets/js/reviews.js" }],
    });
  }

  // Blog index + articles (contentHtml inserted raw, as before)
  writePage("/blog", {
    title: "Blog — Actualités & Perspectives | yellowdjibouti",
    description: "Actualités, conseils et perspectives pour les entreprises à Djibouti.",
    canonical: `${SITE_URL}/blog`,
    body: blogIndexBody(dataset.posts),
  });
  for (const post of dataset.posts) {
    writePage(`/blog/${post.slug}`, {
      title: `${post.title} | yellowdjibouti`,
      body: blogPostBody(post),
    });
  }

  // 404 (static hosts serve this at the root; directory hosts fall back to it)
  writeFile("404.html", renderShell({ body: notFoundBody() }));

  // Root-slug redirects: /<slug> -> /business/<slug> (replaces src/app/[slug])
  for (const business of dataset.businesses) {
    writeFile(`${business.slug}/index.html`, redirectPage(business));
  }

  // Sitemap + robots (ports of src/app/sitemap.ts and robots.ts)
  const now = new Date().toISOString();
  const xmlEscape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const entry = (pathName, priority) =>
    `  <url><loc>${xmlEscape(`${SITE_URL}${encodeURI(pathName)}`)}</loc><lastmod>${now}</lastmod><priority>${priority}</priority></url>`;
  const sitemapUrls = [
    entry("/", 1),
    entry("/annuaire", 0.9),
    entry("/apropos", 0.5),
    entry("/blog", 0.7),
    entry("/contact", 0.5),
    entry("/tarif", 0.6),
    ...activeCategories.map((c) => entry(`/categorie/${getCategorySlug(c.name)}`, 0.7)),
    ...dataset.posts.map((p) => entry(`/blog/${p.slug}`, 0.6)),
    ...dataset.businesses.map((b) => entry(`/business/${b.slug}`, 0.8)),
  ];
  writeFile(
    "sitemap.xml",
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls.join("\n")}\n</urlset>\n`,
    false,
  );
  writeFile(
    "robots.txt",
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\nHost: ${SITE_URL}\n`,
    false,
  );

  console.log(`Built ${pageCount} pages into dist/ (${dataset.businesses.length} businesses, ${dataset.categories.length} categories, ${dataset.posts.length} posts)`);
}

main();
