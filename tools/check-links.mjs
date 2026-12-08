// Verification gate for dist/: page inventory + local link resolution.
// Run after `node tools/build-site.mjs`. Exits 1 on any failure.
//
// Known parity exception: the homepage "Plus" dropdown lists all 60
// non-home categories (including the 24 with no businesses), whose landing
// pages do not exist — identical behavior to the Next.js site today
// (inactive categories 404 there too). Those 24 paths are allowlisted and
// reported as warnings, NOT silently fixed here.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getActiveCategories, getCategorySlug, loadDataset, PLANS,
} from "./lib/data.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const dataset = loadDataset();
const failures = [];
const warnings = [];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith(".html")) out.push(full);
  }
  return out;
}
function resolves(urlPathname) {
  const rel = decodeURIComponent(urlPathname).replace(/^\/+/, "");
  const asFile = path.join(DIST, rel);
  return existsSync(asFile) && statSync(asFile).isFile()
    ? true
    : existsSync(path.join(asFile, "index.html"));
}

// --- Inventory -------------------------------------------------------------
const activeCategories = getActiveCategories(dataset);
const activeSlugs = new Set(activeCategories.map((c) => getCategorySlug(c.name)));
const inactiveSlugs = dataset.categories
  .map((c) => getCategorySlug(c.name))
  .filter((s) => !activeSlugs.has(s));
const inactivePaths = new Set(inactiveSlugs.map((s) => `/categorie/${s}`));

const expectedPages =
  dataset.businesses.length + // business pages
  activeCategories.length + // category landings
  dataset.posts.length + // articles
  PLANS.length + // inscription plans
  7 + // static: /, apropos, tarif, contact, loginpage, annuaire, blog
  1 + // 404.html
  dataset.businesses.length; // root-slug redirect stubs

const htmlFiles = walk(DIST);
if (htmlFiles.length !== expectedPages) {
  failures.push(`page count: expected ${expectedPages}, found ${htmlFiles.length}`);
}
for (const b of dataset.businesses) {
  if (!existsSync(path.join(DIST, "business", b.slug, "index.html"))) failures.push(`missing business page: ${b.slug}`);
  if (!existsSync(path.join(DIST, b.slug, "index.html"))) failures.push(`missing redirect stub: ${b.slug}`);
}
for (const c of activeCategories) {
  const slug = getCategorySlug(c.name);
  if (!existsSync(path.join(DIST, "categorie", slug, "index.html"))) failures.push(`missing category page: ${slug}`);
}
for (const p of dataset.posts) {
  if (!existsSync(path.join(DIST, "blog", p.slug, "index.html"))) failures.push(`missing blog post: ${p.slug}`);
}
if (!existsSync(path.join(DIST, "assets", "data", "directory.json"))) failures.push("missing assets/data/directory.json");

// --- Sitemap / robots --------------------------------------------------------
const sitemapPath = path.join(DIST, "sitemap.xml");
if (!existsSync(sitemapPath)) {
  failures.push("missing sitemap.xml");
} else {
  const locs = (readFileSync(sitemapPath, "utf8").match(/<loc>/g) || []).length;
  const expectedLocs = 6 + activeCategories.length + dataset.posts.length + dataset.businesses.length;
  if (locs !== expectedLocs) failures.push(`sitemap <loc> count: expected ${expectedLocs}, found ${locs}`);
}
const robotsPath = path.join(DIST, "robots.txt");
if (!existsSync(robotsPath) || !readFileSync(robotsPath, "utf8").includes("Sitemap:")) {
  failures.push("missing/invalid robots.txt");
}

// --- Link resolution ---------------------------------------------------------
let scanned = 0;
let allowlisted = 0;
const attrRe = /(?:href|src)="([^"]*)"/g;
for (const file of htmlFiles) {
  const html = readFileSync(file, "utf8");
  const relDir = path.relative(DIST, path.dirname(file)).split(path.sep).join("/");
  const base = "http://check.local/" + (relDir === "." ? "" : relDir + "/");
  for (const match of html.matchAll(attrRe)) {
    const raw = match[1].trim();
    if (!raw || raw.startsWith("#")) continue;
    if (raw.includes("/_next/") || raw.includes("/api/")) {
      failures.push(`forbidden runtime ref "${raw}" in ${path.relative(DIST, file)}`);
      continue;
    }
    if (/^(https?:)?\/\//i.test(raw) || /^(mailto|tel|data|javascript):/i.test(raw)) continue;
    scanned += 1;
    let pathname;
    try {
      pathname = new URL(raw, base).pathname;
    } catch {
      failures.push(`unparseable ref "${raw}" in ${path.relative(DIST, file)}`);
      continue;
    }
    if (resolves(pathname)) continue;
    if (inactivePaths.has(pathname)) {
      allowlisted += 1;
      continue;
    }
    failures.push(`unresolved ${pathname} referenced from ${path.relative(DIST, file)}`);
  }
}

console.log(`pages: ${htmlFiles.length} (expected ${expectedPages})`);
console.log(`local refs scanned: ${scanned}; allowlisted inactive-category refs: ${allowlisted}`);
if (allowlisted > 0) {
  warnings.push(`${allowlisted} link(s) to inactive category landings (parity with current site — those pages 404 today)`);
}
if (warnings.length) for (const w of warnings) console.log(`WARN: ${w}`);
if (failures.length) {
  console.error(`\nFAIL (${failures.length}):`);
  for (const f of failures.slice(0, 40)) console.error(`  - ${f}`);
  if (failures.length > 40) console.error(`  … and ${failures.length - 40} more`);
  process.exit(1);
}
console.log("check-links: OK");
