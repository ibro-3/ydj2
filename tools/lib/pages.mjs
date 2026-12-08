// Page body builders — ports of src/app/**/page.tsx markup.
// All data interpolations go through escapeHtml.
import {
  formatNumberFr, formatRatingFr, getBusinessDistrict, getCategorySlug,
  getFeaturedBusinesses, getHomeCategories, getOtherCategories, getPlanFeatures,
  getRecentBusinesses, PLANS, REGIONS,
} from "./data.mjs";
import { bizCard, breadcrumb, escapeHtml } from "./render.mjs";

const POPULAR_SEARCHES = ["Restaurant", "Hôtel", "Clinique", "Pharmacie", "Banque"];

function heroSection() {
  const rollWords = [...REGIONS, REGIONS[0]]
    .map((r) => `<span class="roll-word">${escapeHtml(r)}</span>`)
    .join("");
  const menuButtons = [
    `<button type="button" role="option" aria-checked="false" data-region="">Djibouti (tout)</button>`,
    ...REGIONS.filter((r) => r !== "Djibouti").map(
      (r) => `<button type="button" role="option" aria-checked="false" data-region="${escapeHtml(r)}">${escapeHtml(r)}</button>`,
    ),
  ].join("");
  const popular = POPULAR_SEARCHES.map(
    (term) => `<a href="/annuaire?q=${encodeURIComponent(term)}">${escapeHtml(term)}</a>`,
  ).join("");
  return `<section class="hero-bleed" aria-label="Recherche d'entreprises à Djibouti">
  <div class="hero-bg" aria-hidden="true">
    <div class="hero-photo"><img src="/assets/hero/herrr.webp" alt="" fetchpriority="high"></div>
    <div class="hero-gradient"></div>
  </div>
  <div class="yd-container hero-bleed-inner">
    <div class="hero-copy-bleed">
      <p class="hero-eyebrow anim-in anim-down">Moteur de recherche local · Djibouti</p>
      <h1 class="hero-title anim-in" style="animation-delay:.15s">Trouvez une entreprise de confiance à
        <span class="city-picker">
          <button type="button" class="city-toggle" aria-haspopup="listbox" aria-expanded="false" aria-label="Choisir la région, actuellement Djibouti">
            <span class="sr-only">Djibouti</span>
            <span class="roll-window" aria-hidden="true"><span class="roll-track">${rollWords}</span></span>
            <i class="fi fi-chevron-down" aria-hidden="true"></i>
          </button>
          <span class="city-menu" role="listbox" aria-label="Choisir une région" hidden>${menuButtons}</span>
        </span>
      </h1>
      <p class="hero-sub anim-in" style="animation-delay:.3s">Entrez en contact directement via WhatsApp, Email, Téléphone ou Réseaux sociaux.</p>
      <form class="search-pill anim-in" style="animation-delay:.45s" role="search" action="/annuaire" method="get">
        <label class="search-icon" for="hero-search"><i class="fi fi-search" aria-hidden="true"></i><span class="sr-only">Rechercher</span></label>
        <input id="hero-search" type="text" name="keyword" autocomplete="off" placeholder="Ex: restaurant, clinique, salle de sport…">
        <button class="btn btn-yellow btn-lg" type="submit">Chercher tout</button>
      </form>
      <div class="popular-searches anim-in" style="animation-delay:.6s">
        <span class="popular-label">Recherches populaires :</span>
        ${popular}
      </div>
    </div>
  </div>
  <div class="hero-wave" aria-hidden="true"><svg viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0,48 C240,80 480,16 720,32 C960,48 1200,80 1440,40 L1440,80 L0,80 Z" /></svg></div>
</section>`;
}

function categoryTile(category) {
  const icon = category.icon
    ? `<img src="${escapeHtml(category.icon)}" alt="" width="24" height="24" loading="lazy">`
    : `<i class="fi fi-list" aria-hidden="true"></i>`;
  return `<a href="/categorie/${escapeHtml(getCategorySlug(category.name))}" class="cat-tile"><span class="cat-icon-circle">${icon}</span><span class="cat-tile-title">${escapeHtml(category.name)}</span></a>`;
}

function plusCategories(categories) {
  const links = categories
    .map((category) => {
      const icon = category.icon
        ? `<img src="${escapeHtml(category.icon)}" alt="" width="16" height="16" loading="lazy">`
        : `<i class="fi fi-list" aria-hidden="true" style="width:16px;text-align:center;color:var(--blue)"></i>`;
      return `<a href="/categorie/${escapeHtml(getCategorySlug(category.name))}" role="menuitem">${icon}${escapeHtml(category.name)}</a>`;
    })
    .join("");
  return `<div class="plus-wrap">
    <button type="button" class="cat-tile" id="plus-toggle" style="width:100%" aria-haspopup="true" aria-expanded="false">
      <span class="cat-icon-circle" aria-hidden="true"><i class="fi fi-dots-horisontal"></i></span>
      <span class="cat-tile-title">Plus</span>
    </button>
    <button type="button" class="plus-backdrop" aria-label="Fermer" hidden style="position:fixed;inset:0;z-index:55;background:transparent;border:0"></button>
    <div class="plus-panel" role="menu" hidden>${links}</div>
  </div>`;
}

const PREV_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>`;
const NEXT_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>`;

export function homeBody(dataset) {
  const homeCategories = getHomeCategories(dataset.categories);
  const otherCategories = getOtherCategories(dataset.categories);
  const featured = getFeaturedBusinesses(dataset.businesses, 8);
  const recent = getRecentBusinesses(dataset.businesses);
  const featuredCards = featured
    .map((b) => bizCard({ ...b, district: getBusinessDistrict(b) }))
    .join("");
  const recentItems = recent
    .map(
      (business) => `<article class="recent-item">
        <div class="recent-thumb">${business.image ? `<img src="${escapeHtml(business.image)}" alt="${escapeHtml(business.name)}" loading="lazy">` : ""}</div>
        <div style="min-width:0">
          <h3 class="truncate"><a href="/business/${escapeHtml(business.slug)}">${escapeHtml(business.name)}</a></h3>
          <div class="recent-addr"><i class="fi fi-map-pin" aria-hidden="true"></i><span class="truncate">${escapeHtml(business.address)}</span></div>
          <div class="recent-addr"><i class="fi fi-star-filled" aria-hidden="true" style="color:var(--star)"></i><span>${escapeHtml(formatRatingFr(business.rating ?? 0))} <span class="text-muted">(${escapeHtml(formatNumberFr(business.reviewsCount))} avis)</span></span></div>
        </div>
      </article>`,
    )
    .join("");
  return `${heroSection()}

<section class="yd-container section" aria-label="Catégories populaires">
  <div class="reveal">
    <div class="section-head-center">
      <p class="section-eyebrow">Parcourir le moteur de recherche</p>
      <h2>Catégories populaires</h2>
      <p class="section-sub">Restaurants, hôtels, cliniques, banques et services B2B — trouvez une entreprise de confiance, par catégorie.</p>
    </div>
    <div class="category-grid">
      ${homeCategories.map(categoryTile).join("")}
      ${plusCategories(otherCategories)}
    </div>
  </div>
</section>

<section class="yd-container section" aria-label="Entreprises en vedette" style="padding-top:0">
  <div class="reveal">
    <div class="section-head-center">
      <p class="section-eyebrow">Sélection Yellow Djibouti</p>
      <h2>Entreprises en Vedette</h2>
      <p class="section-sub">Des entreprises joignables directement, avec avis et coordonnées vérifiées sur leur fiche.</p>
      <p style="margin-top:1rem"><a href="/annuaire" class="btn btn-outline-yellow btn-sm">Tous consulter <i class="fi fi-arrow-long-right" aria-hidden="true"></i></a></p>
    </div>
    <div>
      <div class="featured-viewport" role="region" aria-label="Entreprises en vedette, défilant horizontalement" tabindex="0">
        <div class="featured-track">${featuredCards}</div>
      </div>
      <div class="carousel-bottom-row">
        <div class="carousel-progress" role="progressbar" aria-label="Progression du défilement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span style="width:0%"></span></div>
        <div class="carousel-controls">
          <button type="button" class="carousel-btn" data-carousel="prev" aria-label="Entreprises vedettes précédentes" disabled>${PREV_SVG}</button>
          <button type="button" class="carousel-btn" data-carousel="next" aria-label="Entreprises vedettes suivantes">${NEXT_SVG}</button>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="yd-container" aria-label="Inscrivez gratuitement votre entreprise">
  <div class="reveal">
    <div class="cta-card">
      <div class="cta-copy">
        <div>
          <h2 class="cta-title">Inscrivez gratuitement votre entreprise</h2>
          <p>Rejoignez le moteur No 1 de recherche locale des entreprises et services à Djibouti. Augmentez votre visibilité en ligne.</p>
          <ul class="cta-list">
            <li><i class="fi fi-check" aria-hidden="true"></i> Inscription rapide</li>
            <li><i class="fi fi-check" aria-hidden="true"></i> Visibilité, trafic, clients</li>
            <li><i class="fi fi-check" aria-hidden="true"></i> Leads qualifiés</li>
            <li><i class="fi fi-check" aria-hidden="true"></i> Contact direct par WhatsApp, Email, Téléphone et Réseaux sociaux</li>
          </ul>
          <a href="/tarif" class="btn btn-bright btn-lg"><i class="fi fi-plus" aria-hidden="true"></i> Ajouter Mon Business</a>
        </div>
      </div>
      <div class="cta-media"><img src="/assets/background/cta-gb-5.jpeg" alt="" loading="lazy"></div>
    </div>
  </div>
  <div style="height:2.5rem"></div>
</section>

<section class="yd-container section" aria-label="Récemment inscrits">
  <div class="reveal">
    <div class="split-band">
      <a href="/tarif" class="accent-card">
        <h2>Ils l'ont fait,<span>&nbsp;et vous ?</span></h2>
        <p>Commencez par enregistrer votre business dès maintenant !</p>
        <img src="/assets/business/new-2.jpeg" alt="Entreprises inscrites sur Yellow Djibouti" width="400" height="333" style="width:70%;height:auto" loading="lazy">
      </a>
      <div>
        <div class="section-head"><h2 class="section-title section-title-blue">Récemment inscrits</h2></div>
        <div class="recent-grid">${recentItems}</div>
      </div>
    </div>
  </div>
</section>`;
}

const VALUES = [
  { icon: "fi fi-grid", title: "Simple", text: "Naviguez facilement et partagez vos découvertes d'un simple clic." },
  { icon: "fi fi-gift", title: "Gratuit", text: "Accédez à toutes nos fonctionnalités sans aucun frais." },
  { icon: "fi fi-security", title: "Confiance", text: "Chaque organisation est vérifiée à 100% avant d'être répertoriée dans notre moteur de recherche." },
  { icon: "fi fi-code", title: "Innovation", text: "Nous nous engageons à améliorer constamment notre plateforme pour une expérience utilisateur optimale." },
];
const CHECKLIST = [
  "Large choix de catégories de services",
  "Facilité de recherche et de comparaison",
  "Avis et évaluations pour vous aider à choisir",
  "Lisez les ressources sur notre blog",
  "Contact direct par email, téléphone et réseaux sociaux",
];

export function aproposBody() {
  const values = VALUES.map(
    (v) => `<div class="form-card value-card"><span class="cat-icon-circle" aria-hidden="true"><i class="${escapeHtml(v.icon)}"></i></span><h3>${escapeHtml(v.title)}</h3><p style="margin:0">${escapeHtml(v.text)}</p></div>`,
  ).join("");
  const checklist = CHECKLIST.map(
    (item) => `<li><i class="fi fi-check" aria-hidden="true"></i>${escapeHtml(item)}</li>`,
  ).join("");
  return `<div class="yd-container">
  <div class="page-hero">
    <h1>Explorez les entreprises et services à Djibouti</h1>
    <p style="max-width:760px;margin-inline:auto">Yellow Djibouti est une plateforme de recherche B2B et B2C pour les entreprises et les services professionnels à Djibouti.</p>
  </div>
  <h2 style="font-size:1.5rem">Nos valeurs</h2>
  <p>Explorez et trouvez facilement les entreprises privées, les services professionnels et les organisations dont vous avez besoin à Djibouti.</p>
  <div class="values-grid">${values}</div>
  <div class="about-grid">
    <img src="/assets/about/01.jpg" alt="Yellow Djibouti — moteur de recherche des entreprises" width="800" height="800" style="width:100%;height:auto" loading="lazy">
    <div>
      <h2 style="font-size:1.6rem">Experience sur la plateforme !</h2>
      <p>Naviguez sur la plateforme librement sans frais ni besoin de créer un compte.</p>
      <ul class="check-list">${checklist}</ul>
      <a href="/annuaire" class="btn btn-blue btn-lg">Voir le moteur de recherche</a>
    </div>
  </div>
</div>`;
}

const WHY = [
  { icon: "fi fi-award", title: "Reference", text: "Notre plateforme est reconnue comme le choix numéro un pour trouver rapidement et facilement les entreprises et services dont vous avez besoin." },
  { icon: "fi fi-cash", title: "Prix compétitifs", text: "Nos tarifs sont compétitifs et transparents, offrant un excellent rapport qualité-prix pour tous nos services." },
  { icon: "fi fi-clock", title: "Support 24/7", text: "Notre équipe de support est disponible jour et nuit pour répondre à vos questions et résoudre vos problèmes efficacement." },
];
const STEPS = [
  { title: "Inscrivez votre entreprise", text: "Cliquez sur le bouton Ajouter Mon business." },
  { title: "Choisissez votre forfait", text: "Découvrez nos différents forfaits adaptés à vos besoins. Sélectionnez celui qui vous convient le mieux." },
  { title: "Finalisez votre inscription et paiement", text: "Terminez votre inscription en fournissant les informations de votre structure. Paiement par cash, WAFI ou Dmoney. Commencez à profiter des avantages de notre plateforme dès maintenant." },
];

export function tarifBody() {
  const plans = PLANS.map(
    (plan) => `<article class="plan-card">
      <img src="${escapeHtml(plan.icon)}" alt="" width="54" height="54" class="plan-icon" loading="lazy">
      <h3 class="plan-name">${escapeHtml(plan.name)}</h3>
      <p class="plan-price">${escapeHtml(plan.price)} <span>${escapeHtml(plan.period)}</span></p>
      <p class="text-muted" style="margin-top:-0.6rem;margin-bottom:1.1rem;font-weight:600">${escapeHtml(plan.visibility)}</p>
      <ul class="plan-features">${getPlanFeatures(plan).map((f) => `<li><i class="fi fi-check" aria-hidden="true"></i>${escapeHtml(f)}</li>`).join("")}</ul>
      <a href="/welcome/inscription_annuaire/${plan.id}" class="btn btn-yellow btn-block">${escapeHtml(plan.cta)}</a>
    </article>`,
  ).join("");
  const why = WHY.map(
    (item) => `<div class="form-card value-card"><span class="cat-icon-circle" aria-hidden="true"><i class="${escapeHtml(item.icon)}"></i></span><h3>${escapeHtml(item.title)}</h3><p style="margin:0">${escapeHtml(item.text)}</p></div>`,
  ).join("");
  const steps = STEPS.map(
    (step, i) => `<div class="form-card step-card" style="text-align:left;display:flex;gap:1rem;align-items:flex-start"><span class="step-num" style="margin:0;flex:none">${i + 1}</span><div><h3 style="margin-bottom:0.3rem">${escapeHtml(step.title)}</h3><p style="margin:0">${escapeHtml(step.text)}</p></div></div>`,
  ).join("");
  return `<div class="yd-container">
  <div class="page-hero">
    <h1>Sélectionnez le forfait qui vous convient !</h1>
    <p style="max-width:820px;margin-inline:auto">Les forfaits supérieurs sont plus visibles sur notre plateforme, ils génèrent donc plus de trafic de visiteurs en ligne dans les emplacements que vous desservez !</p>
  </div>
  <h2 class="section-title" style="margin-top:1rem">Choisissez votre plan</h2>
  <div class="pricing-grid">${plans}</div>
  <h2 class="section-title">Pourquoi nous choisir ?</h2>
  <div class="values-grid values-grid-3">${why}</div>
  <div class="about-grid" style="margin-top:0">
    <img src="/assets/pricing/how-it-work.jpeg" alt="Comment ça marche" width="700" height="700" style="width:100%;height:auto;border-radius:0.5rem" loading="lazy">
    <div>
      <h2 class="section-title">Comment ça marche</h2>
      <div class="steps-grid" style="grid-template-columns:1fr;margin:1.2rem 0 0">${steps}</div>
    </div>
  </div>
  <div class="form-card text-center" style="margin-bottom:3rem;background:var(--yellow-pale)">
    <h2>Decouvrez yellowdjibouti ici</h2>
    <p style="max-width:640px;margin-inline:auto">Vous recherchez un moyen simple et efficace de vous faire connaître et de développer votre activité ? Ne cherchez plus, le Moteur de recherche 2.0 est fait pour vous !</p>
    <a href="/annuaire" class="btn btn-blue btn-lg">Voir le moteur de recherche</a>
  </div>
</div>`;
}

export function contactBody() {
  return `<div class="yd-container">
  ${breadcrumb([{ label: "Accueil", href: "/" }, { label: "Contactez-nous" }])}
  <h1 style="font-size:clamp(1.8rem,3vw,2.4rem)">Contactez-nous</h1>
  <div class="contact-cards">
    <a class="form-card contact-card" href="mailto:support@yellowdjibouti.com">
      <span class="cat-icon-circle" aria-hidden="true"><i class="fi fi-mail"></i></span>
      <h2>Écrivez-nous</h2>
      <p style="margin:0;color:var(--blue);font-weight:600">support@yellowdjibouti.com</p>
    </a>
    <a class="form-card contact-card" href="tel:+25377604069">
      <span class="cat-icon-circle" aria-hidden="true"><i class="fi fi-phone"></i></span>
      <h2>Appelez-nous à tout moment</h2>
      <p style="margin:0;color:var(--blue);font-weight:600">+(253) 77 60 40 69</p>
    </a>
    <div class="form-card contact-card">
      <span class="cat-icon-circle" aria-hidden="true"><i class="fi fi-share"></i></span>
      <h2>Suivez-nous</h2>
      <p style="margin:0 0 0.6rem;color:var(--blue);font-weight:600">@yellowdjibouti</p>
      <p style="margin:0;display:flex;gap:0.6rem;justify-content:center">
        <a class="share-btn share-li" href="https://www.linkedin.com/company/yellowdjibouti/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><i class="fi fi-linkedin" aria-hidden="true"></i></a>
        <a class="share-btn share-fb" href="https://www.facebook.com/profile.php?id=61564656153070&mibextid=ZbWKwL" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i class="fi fi-facebook" aria-hidden="true"></i></a>
        <a class="share-btn share-tw" href="https://x.com/yellowdjibouti" target="_blank" rel="noopener noreferrer" aria-label="X (Twitter)"><i class="fi fi-twitter" aria-hidden="true"></i></a>
      </p>
    </div>
  </div>
  <div class="contact-split">
    <div class="contact-split-media"><img src="/assets/about/contact.jpeg" alt="Contacter Yellow Djibouti" loading="lazy"></div>
    <div class="contact-split-form">
      <form class="form-card" id="contact-form">
        <h2 style="margin-bottom:1.2rem">Envoyer un message</h2>
        <div class="form-two-col">
          <div class="field"><label for="contact-name">Nom *</label><input class="input form-control" id="contact-name" name="name" required autocomplete="name"></div>
          <div class="field"><label for="contact-email">Email *</label><input class="input form-control" id="contact-email" name="email" type="email" required autocomplete="email" spellcheck="false"></div>
        </div>
        <div class="field"><label for="contact-subject">Sujet</label><input class="input form-control" id="contact-subject" name="subject"></div>
        <div class="field"><label for="contact-message">Message *</label><textarea class="input form-control" id="contact-message" name="message" rows="5" required></textarea></div>
        <button type="submit" class="btn btn-yellow btn-lg"><i class="fi fi-send" aria-hidden="true"></i> <span class="submit-label" data-idle="Envoyer">Envoyer</span></button>
      </form>
    </div>
  </div>
</div>`;
}

export function loginBody() {
  return `<div class="yd-container narrow-wrap">
  <div class="text-center" style="margin-bottom:1.4rem"><img src="/assets/logo/yellowdjlogo2.png" alt="Yellow Djibouti" width="140" height="45" style="margin-inline:auto"></div>
  <div class="form-card">
    <h1 style="font-size:1.5rem;text-align:center;margin-bottom:1.3rem">Connexion</h1>
    <form id="login-form">
      <div class="field"><label for="login-email">Email</label><input class="input form-control" id="login-email" name="email" type="email" required autocomplete="email" spellcheck="false" placeholder="vous@exemple.com…"></div>
      <div class="field"><label for="login-password">Mot de passe</label><input class="input form-control" id="login-password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••"></div>
      <button type="submit" class="btn btn-yellow btn-lg btn-block"><i class="fi fi-user" aria-hidden="true"></i> Connexion</button>
    </form>
    <p class="text-center text-muted" style="margin-top:1.1rem;margin-bottom:0">Pas encore de compte ? <a href="/tarif" style="font-weight:600">Ajouter Mon Business</a></p>
  </div>
</div>`;
}

export function inscriptionBody(plan, categories) {
  const options = categories
    .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
    .join("");
  return `<div class="yd-container narrow-wrap" style="max-width:760px">
  ${breadcrumb([{ label: "Tarifs", href: "/tarif" }, { label: `Inscription — ${plan.name}` }])}
  <h1 style="font-size:clamp(1.6rem,3vw,2.1rem);margin-bottom:1.3rem">Inscrivez votre entreprise</h1>
  <form class="form-card" id="inscription-form" data-plan-id="${escapeHtml(plan.id)}" data-plan-name="${escapeHtml(plan.name)}" data-plan-price="${escapeHtml(plan.price)}" data-plan-period="${escapeHtml(plan.period)}">
    <div class="alert-success" style="background:var(--yellow-pale);border-color:#f3dfa0;color:#6b5200">Forfait choisi : <strong>${escapeHtml(plan.name)}</strong> — ${escapeHtml(plan.price)} ${escapeHtml(plan.period)}</div>
    <div class="field"><label for="ins-name">Nom de l'entreprise *</label><input class="input form-control" id="ins-name" name="business_name" required autocomplete="organization" placeholder="Ex : Restaurant Le Palmier…"></div>
    <div class="form-two-col">
      <div class="field"><label for="ins-category">Catégorie *</label>
        <select class="input form-control" id="ins-category" name="category_id" required>
          <option value="" disabled selected>Choisir une catégorie</option>
          ${options}
        </select>
      </div>
      <div class="field"><label for="ins-phone">Téléphone (WhatsApp) *</label><input class="input form-control" id="ins-phone" name="phone" type="tel" required autocomplete="tel" placeholder="+253 77 00 00 00…"></div>
    </div>
    <div class="form-two-col">
      <div class="field"><label for="ins-email">Email *</label><input class="input form-control" id="ins-email" name="email" type="email" required autocomplete="email" spellcheck="false" placeholder="contact@entreprise.dj…"></div>
      <div class="field"><label for="ins-website">Site web</label><input class="input form-control" id="ins-website" name="website" type="url" autocomplete="url" spellcheck="false" placeholder="https://…"></div>
    </div>
    <div class="field"><label for="ins-address">Adresse de l'entreprise *</label><input class="input form-control" id="ins-address" name="address" required placeholder="Quartier, ville…"></div>
    <div class="field"><label for="ins-description">Description de l'entreprise</label><textarea class="input form-control" id="ins-description" name="description" rows="4" placeholder="Présentez votre activité, vos services…"></textarea></div>
    <button type="submit" class="btn btn-bright btn-lg btn-block"><i class="fi fi-plus" aria-hidden="true"></i> <span class="submit-label" data-idle="Finaliser mon inscription">Finaliser mon inscription</span></button>
    <p class="text-muted" style="margin-top:0.8rem;font-size:0.88rem">Paiement accepté : Cash · WAFI · Dmoney</p>
  </form>
</div>`;
}

function explorerMarkup(defaultCategoryId, totalCount) {
  const dataAttr = defaultCategoryId ? ` data-category-id="${escapeHtml(defaultCategoryId)}"` : "";
  return `<div id="directory-explorer"${dataAttr}>
  <form class="dir-search" role="search">
    <label class="sr-only" for="dir-category">Catégorie</label>
    <select id="dir-category"><option value="">Catégorie</option></select>
    <label class="sr-only" for="dir-keyword">Mot-clé</label>
    <input id="dir-keyword" type="text" name="keyword" autocomplete="off" placeholder="Ex : restaurant, clinique, pharmacie…">
    <button class="btn btn-yellow" type="submit" id="searchButton">Rechercher</button>
  </form>
  <div class="quick-chips" id="dir-quick-chips" aria-label="Catégories populaires"></div>
  <div class="dir-toolbar">
    <div class="dir-toolbar-row">
      <div class="field">
        <label for="dir-region">Région</label>
        <select id="dir-region" class="input"><option value="">Toutes les régions</option></select>
      </div>
      <div class="field">
        <label for="dir-district">Quartier / zone</label>
        <select id="dir-district" class="input"><option value="">Tous les quartiers</option></select>
      </div>
      <div class="field">
        <label for="dir-sort">Trier par</label>
        <select id="dir-sort" class="input">
          <option value="relevance">Pertinence</option>
          <option value="rating">Mieux notés</option>
          <option value="az">Nom A → Z</option>
        </select>
      </div>
      <label class="contact-toggle"><input type="checkbox" id="dir-contact"> Contact direct uniquement</label>
      <button type="button" class="btn btn-ghost btn-sm" id="dir-clear" hidden><i class="fi fi-x" aria-hidden="true"></i> Tout effacer</button>
    </div>
  </div>
  <p class="dir-count" aria-live="polite">${escapeHtml(formatNumberFr(totalCount))} Entreprises</p>
  <div id="dir-results"><noscript><div class="form-card text-center"><h2>JavaScript requis</h2><p style="margin:0">La recherche dans l'annuaire nécessite JavaScript. Parcourez les catégories depuis la page d'accueil.</p></div></noscript></div>
  <div class="load-more-wrap" hidden><button type="button" class="btn btn-outline-blue btn-lg" id="dir-load-more">Voir plus d'entreprises</button></div>
</div>`;
}

export function annuaireBody(totalCount) {
  return `<div class="yd-container">
  <div style="padding-top:2rem">
    <h1 style="font-size:clamp(1.7rem,3vw,2.3rem);margin-bottom:1.4rem">Trouvez une entreprise</h1>
    ${explorerMarkup(null, totalCount)}
  </div>
</div>`;
}

export function categoryBody(category, stats) {
  const districtLinks = stats.topDistricts
    .map((d) => `<a href="/annuaire?category=${escapeHtml(category.id)}&amp;district=${encodeURIComponent(d)}">${escapeHtml(d)}</a>`)
    .join(", ");
  return `<div class="yd-container">
  ${breadcrumb([
    { label: "Accueil", href: "/" },
    { label: "Moteur de recherche", href: "/annuaire" },
    { label: category.name },
  ])}
  <h1 style="font-size:clamp(1.7rem,3vw,2.3rem)">${escapeHtml(category.name)} à Djibouti</h1>
  <p style="max-width:760px">Trouvez les entreprises de confiance dans la catégorie <strong>${escapeHtml(category.name)}</strong> à Djibouti : ${escapeHtml(formatNumberFr(stats.count))} établissement${stats.count > 1 ? "s" : ""} avec adresses, avis et contact direct (WhatsApp, téléphone, email).${stats.topDistricts.length > 0 ? ` Zones les plus présentes : ${districtLinks}.` : ""}</p>
  ${explorerMarkup(category.id, stats.count)}
</div>`;
}

export function notFoundBody() {
  return `<div class="yd-container notfound">
  <h1>404 — Page introuvable</h1>
  <p>La page que vous cherchez n'existe pas ou a été déplacée.</p>
  <a href="/" class="btn btn-yellow btn-lg">Retour à l'accueil</a>
</div>`;
}
