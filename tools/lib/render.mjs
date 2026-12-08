// Shared HTML shell + partials. Ports of src/app/layout.tsx, Header, Footer,
// WhatsAppFloat, Stars, BusinessCard, and the .crumbs breadcrumb (now using
// Bootstrap breadcrumb classes, skinned in custom.css).
import { formatNumberFr, formatRatingFr, SITE_URL } from "./data.mjs";

export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Runs before first paint: applies saved (or OS-preferred) theme to <html>,
// plus Bootstrap's data-bs-theme so Bootstrap components follow suit.
export const THEME_INIT_SCRIPT = `(function(){try{var t=window.localStorage.getItem("ydj-theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;document.documentElement.dataset.bsTheme=t;}catch(e){document.documentElement.dataset.theme="light";document.documentElement.dataset.bsTheme="light";}})();`;

const DEFAULT_DESCRIPTION =
  "Yellow Djibouti, le moteur de recherche local pour Restaurants, Hôtels, Immobilier, Santé, Éducation, Services B2B et plus. Trouvez adresses, avis, notes, photos et cartes des entreprises près de chez vous et bien plus encore !";

const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>`;
const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>`;

const NAV = [
  { href: "/apropos", label: "A Propos", icon: "fi fi-info-circle" },
  { href: "/blog", label: "Blog", icon: "fi fi-file" },
  { href: "/contact", label: "Contact", icon: "fi fi-mail" },
];

/** Port of Header.tsx. Active-link marking is done client-side by header.js. */
export function headerHtml() {
  const navItems = NAV.map(
    (item) => `<a class="nav-link" href="${item.href}"><i class="${item.icon}" aria-hidden="true"></i> ${item.label}</a>`,
  ).join("");
  return `<header class="site-header">
  <div class="yd-container header-inner">
    <a href="/" class="brand-logo" aria-label="Yellow Djibouti — Accueil">
      <img class="brand-logo-light" src="/assets/logo/yellowdjlogo2.png" alt="Yellow Djibouti" width="116" height="37" fetchpriority="high">
      <img class="brand-logo-dark" src="/assets/logo/yellowdjlogo.png" alt="" width="116" height="37" fetchpriority="high" aria-hidden="true">
    </a>
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Ouvrir le menu">
      <i class="fi fi-align-justify" aria-hidden="true"></i>
    </button>
    <nav id="main-nav" class="main-nav" aria-label="Navigation principale">
      <a class="nav-link nav-link-sep" href="https://wa.me/+25377604069" target="_blank" rel="noopener noreferrer"><i class="fi fi-whatsapp" aria-hidden="true"></i> WhatsApp</a>
      <a class="nav-link" href="/"><i class="fi fi-home" aria-hidden="true"></i> Accueil</a>
      ${navItems}
      <a class="nav-link nav-link-mobile-only" href="/loginpage"><i class="fi fi-user" aria-hidden="true"></i> Connexion</a>
    </nav>
    <div class="header-actions">
      <a class="btn btn-ghost btn-sm" href="/loginpage"><i class="fi fi-user" aria-hidden="true"></i> Connexion</a>
      <a class="btn btn-yellow btn-sm" href="/tarif"><i class="fi fi-plus" aria-hidden="true"></i> Ajouter&nbsp;<span class="btn-label-long">Mon Business</span></a>
      <button type="button" class="theme-toggle" id="theme-toggle" aria-pressed="false" aria-label="Mode sombre" title="Mode sombre"><span class="icon-moon">${MOON_ICON}</span><span class="icon-sun">${SUN_ICON}</span></button>
    </div>
  </div>
</header>`;
}

/** Port of Footer.tsx. */
export function footerHtml() {
  return `<footer class="site-footer">
  <div class="yd-container">
    <div class="footer-top">
      <div><a href="/" aria-label="Yellow Djibouti"><img src="/assets/logo/yellowdjlogo.png" alt="Yellow Djibouti" width="100" height="32" loading="lazy" decoding="async"></a></div>
      <div class="footer-mail"><a href="mailto:support@yellowdjibouti.com"><i class="fi fi-mail" aria-hidden="true"></i> support@yellowdjibouti.com</a></div>
      <div class="footer-phone"><a href="tel:+25377604069"><i class="fi fi-device-mobile" aria-hidden="true"></i> (+253) 77 604069</a></div>
    </div>
    <div class="footer-bottom">
      <div class="footer-bottom-row">
        <p><span>© Tous les droits réservés.</span> <a class="owner" href="/business/opentek-sarl">Opentek Sarl</a></p>
        <div class="social-row">
          <a class="social-btn" href="https://www.linkedin.com/company/yellowdjibouti/" target="_blank" rel="noopener noreferrer" aria-label="Suivez-nous sur LinkedIn"><i class="fi fi-linkedin" aria-hidden="true"></i></a>
          <a class="social-btn" href="https://www.facebook.com/profile.php?id=61564656153070&mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer" aria-label="Suivez-nous sur Facebook"><i class="fi fi-facebook" aria-hidden="true"></i></a>
          <a class="social-btn" href="https://x.com/yellowdjibouti" target="_blank" rel="noopener noreferrer" aria-label="Suivez-nous sur X (Twitter)"><i class="fi fi-twitter" aria-hidden="true"></i></a>
        </div>
      </div>
    </div>
  </div>
</footer>`;
}

/** Port of WhatsAppFloat.tsx (business pages omit it — see renderShell). */
export function whatsappFloatHtml() {
  return `<a class="whatsapp-float" href="https://wa.me/+25377604069" target="_blank" rel="noopener noreferrer" aria-label="Contacter Yellow Djibouti sur WhatsApp" title="WhatsApp"><i class="fi fi-whatsapp" aria-hidden="true"></i></a>`;
}

/** Five-star display (port of Stars.tsx). Average rating on a 0–5 scale. */
export function stars(rating, size) {
  const full = Math.round(Math.min(5, Math.max(0, rating)));
  const icons = Array.from({ length: 5 }, (_, i) =>
    i < full
      ? `<i class="fi fi-star-filled" aria-hidden="true"></i>`
      : `<i class="fi fi-star" aria-hidden="true"></i>`,
  ).join("");
  const style = size ? ` style="font-size:${escapeHtml(size)}"` : "";
  return `<span class="stars" role="img" aria-label="Note ${escapeHtml(formatRatingFr(rating))} sur 5"${style}>${icons}</span>`;
}

/** Vertical featured-business card (port of BusinessCard.tsx). Expects a full or slim business with district. */
export function bizCard(business) {
  const media = business.image
    ? `<img src="${escapeHtml(business.image)}" alt="${escapeHtml(business.name)}" loading="lazy" decoding="async">`
    : `<span class="biz-media-placeholder" aria-hidden="true"><i class="fi fi-building"></i></span>`;
  return `<article class="biz-card">
  <div class="biz-card-media">${media}</div>
  <div class="biz-card-body">
    <h3 class="biz-card-title truncate"><a href="/business/${escapeHtml(business.slug)}">${escapeHtml(business.name)}</a></h3>
    <div class="biz-card-meta">
      ${stars(business.rating ?? 0, "0.85rem")}
      <span>${escapeHtml(formatRatingFr(business.rating ?? 0))} (${escapeHtml(formatNumberFr(business.reviewsCount))} avis)</span>
      <span class="biz-card-loc"><i class="fi fi-map-pin" aria-hidden="true"></i><span class="truncate">${escapeHtml(business.district ?? "")}</span></span>
    </div>
    <a href="/business/${escapeHtml(business.slug)}" class="btn btn-neu btn-sm biz-card-cta"><i class="fi fi-eye" aria-hidden="true"></i> Consulter</a>
  </div>
</article>`;
}

/** Breadcrumb with Bootstrap classes. Items: [{label, href?}] — last item is current when it has no href. */
export function breadcrumb(items) {
  const lis = items
    .map((item, i) => {
      const last = i === items.length - 1;
      if (item.href && !last) {
        return `<li class="breadcrumb-item"><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`;
      }
      return `<li class="breadcrumb-item active" aria-current="page">${escapeHtml(item.label)}</li>`;
    })
    .join("");
  return `<nav aria-label="Fil d'Ariane"><ol class="breadcrumb">${lis}</ol></nav>`;
}

/**
 * Full HTML document (port of app/layout.tsx).
 * opts: { title, description (null omits; undefined = site default), canonical,
 *         body, scripts: [{src, module?}], omitWhatsAppFloat }
 */
export function renderShell(opts = {}) {
  const {
    title = "Moteur de recherche local pour entreprises et services à Djibouti | yellowdjibouti",
    description = DEFAULT_DESCRIPTION,
    canonical = null,
    body = "",
    scripts = [],
    omitWhatsAppFloat = false,
  } = opts;
  const scriptTags = [
    `<script src="/assets/vendor/bootstrap/js/bootstrap.bundle.min.js" defer></script>`,
    `<script src="/assets/js/theme.js" defer></script>`,
    `<script src="/assets/js/header.js" defer></script>`,
    `<script src="/assets/js/reveal.js" defer></script>`,
    ...scripts.map((s) =>
      s.module
        ? `<script type="module" src="${escapeHtml(s.src)}"></script>`
        : `<script src="${escapeHtml(s.src)}" defer></script>`,
    ),
  ].join("\n");
  return `<!doctype html>
<html lang="fr" data-theme="light">
<head>
<meta charset="utf-8">
<script>${THEME_INIT_SCRIPT}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
${description ? `<meta name="description" content="${escapeHtml(description)}">\n` : ""}${canonical ? `<link rel="canonical" href="${escapeHtml(canonical)}">\n` : ""}<meta name="theme-color" content="#ffffff">
<meta name="keywords" content="recherche entreprises Djibouti, restaurants Djibouti, hôtels Djibouti, immobilier Djibouti, services Djibouti, moteur de recherche entreprises, avis entreprises, yellow pages Djibouti">
<meta name="author" content="Opentek">
<meta name="google-site-verification" content="zpaUsWgFD_vF4uijsqBW3-YlYt0O1BEIk-HMER97g">
<link rel="icon" href="/assets/logo/favicon.png">
<link rel="apple-touch-icon" href="/assets/logo/apple-touch-icon-180x180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/vendor/bootstrap/css/bootstrap.min.css">
<link rel="stylesheet" href="/assets/css/finder-icons.css">
<link rel="stylesheet" href="/assets/css/custom.css">
${scriptTags}
</head>
<body>
<a class="skip-link" href="#contenu">Aller au contenu</a>
${headerHtml()}
<main class="page-main" id="contenu">
${body}
</main>
${footerHtml()}
${omitWhatsAppFloat ? "" : whatsappFloatHtml()}
</body>
</html>
`;
}

export { SITE_URL };
