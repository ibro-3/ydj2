// Verification gate for dist/: page inventory + local link resolution.
// Run after `node tools/build-site.mjs`. Exits 1 on any failure.
//
// All 65 category landings are generated (including the 24 with no
// businesses, whose explorer shows the zero-result state), so every
// homepage "Plus" link resolves. (The Next.js site 404'd those 24.)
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

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith(".html")) out.push(full);
  }
  return out;
}
function resolves(urlPathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPathname);
  } catch {
    return false; // malformed % sequence — reported as unresolved by caller
  }
  const rel = decoded.replace(/^\/+/, "");
  const asFile = path.join(DIST, rel);
  return existsSync(asFile) && statSync(asFile).isFile()
    ? true
    : existsSync(path.join(asFile, "index.html"));
}

// --- Inventory -------------------------------------------------------------
const activeCategories = getActiveCategories(dataset);

const expectedPages =
  dataset.businesses.length + // business pages
  dataset.categories.length + // category landings (all 65, incl. empty ones)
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
for (const c of dataset.categories) {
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
    failures.push(`unresolved ${pathname} referenced from ${path.relative(DIST, file)}`);
  }
}

// --- CSS url() refs (e.g. Finder icon fonts) --------------------------------
const cssFiles = [];
(function walkCss(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walkCss(full);
    else if (name.endsWith(".css")) cssFiles.push(full);
  }
})(path.join(DIST, "assets", "css"));
for (const file of cssFiles) {
  const css = readFileSync(file, "utf8");
  const relDir = path.relative(DIST, path.dirname(file)).split(path.sep).join("/");
  const base = "http://check.local/" + relDir + "/";
  for (const match of css.matchAll(/url\(([^)]+)\)/g)) {
    const raw = match[1].trim().replace(/^['"]|['"]$/g, "");
    if (!raw || raw.startsWith("data:") || /^(https?:)?\/\//i.test(raw)) continue;
    let pathname;
    try {
      pathname = new URL(raw, base).pathname;
    } catch {
      failures.push(`unparseable CSS url "${raw}" in ${path.relative(DIST, file)}`);
      continue;
    }
    if (!resolves(pathname)) failures.push(`unresolved CSS url ${pathname} referenced from ${path.relative(DIST, file)}`);
  }
}

// --- Finder icon coverage ------------------------------------------------------
// finder-icons.css is purged to the icons actually referenced; fail if markup
// or JS references an icon the purged CSS no longer defines.
// Known pre-existing gap: fi-eye (used by bizCard) was never defined in the
// original Finder CSS either — the glyph never rendered; parity kept.
const ICON_KNOWN_MISSING = new Set(["fi-eye"]);
const definedIcons = new Set(
  [...readFileSync(path.join(DIST, "assets", "css", "finder-icons.css"), "utf8")
    .matchAll(/\.fi-([a-z0-9-]+):before/g)].map((m) => "fi-" + m[1]),
);
const usedIcons = new Set();
for (const file of htmlFiles) {
  for (const m of readFileSync(file, "utf8").matchAll(/\bfi-([a-z0-9-]+)\b/g)) usedIcons.add("fi-" + m[1]);
}
(function walkJs(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walkJs(full);
    else if (/\.(js|mjs)$/i.test(name)) {
      for (const m of readFileSync(full, "utf8").matchAll(/\bfi-([a-z0-9-]+)\b/g)) usedIcons.add("fi-" + m[1]);
    }
  }
})(path.join(DIST, "assets", "js"));
for (const icon of usedIcons) {
  if (!definedIcons.has(icon) && !ICON_KNOWN_MISSING.has(icon)) {
    failures.push(`icon class ${icon} referenced but not defined in finder-icons.css (purged subset?)`);
  }
}

// --- Image report -------------------------------------------------------------
// Advisory only: the owner restored the original full-size images, so there
// is no hard per-file budget anymore. The report keeps total/largest visible
// so future additions stay a conscious choice (see README).
const IMAGE_BUDGET_BYTES = 512 * 1024;
let mediaBytes = 0;
let mediaCount = 0;
let largestImage = { bytes: 0, rel: "" };
(function walkMedia(dir) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walkMedia(full);
    else if (/\.(webp|png|jpe?g)$/i.test(name)) {
      const bytes = statSync(full).size;
      mediaBytes += bytes;
      mediaCount += 1;
      if (bytes > largestImage.bytes) largestImage = { bytes, rel: path.relative(DIST, full) };
      if (bytes > IMAGE_BUDGET_BYTES) {
        console.log(`WARN: image over ${IMAGE_BUDGET_BYTES / 1024}KB advisory budget: ${path.relative(DIST, full)} (${Math.round(bytes / 1024)}KB)`);
      }
    }
  }
})(path.join(DIST, "assets"));
console.log(`images: ${mediaCount} files, ${(mediaBytes / 1e6).toFixed(2)}MB total, largest ${(largestImage.bytes / 1024).toFixed(0)}KB (${largestImage.rel})`);

console.log(`pages: ${htmlFiles.length} (expected ${expectedPages})`);
console.log(`local refs scanned: ${scanned}`);
if (failures.length) {
  console.error(`\nFAIL (${failures.length}):`);
  for (const f of failures.slice(0, 40)) console.error(`  - ${f}`);
  if (failures.length > 40) console.error(`  … and ${failures.length - 40} more`);
  process.exit(1);
}
console.log("check-links: OK");
