// Page body builders — ports of src/app/**/page.tsx markup.
// All data interpolations go through escapeHtml.
import {
  formatDateFr, formatNumberFr, formatRatingFr, getBusinessDistrict, getCategorySlug,
  getFeaturedBusinesses, getHomeCategories, getOtherCategories, getPlanFeatures,
  getRecentBusinesses, PLANS, REGIONS, SITE_URL, telHref, whatsappHref,
} from "./data.mjs";
import { bizCard, breadcrumb, escapeHtml, stars } from "./render.mjs";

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
          <button type="button" class="city-toggle" data-bs-toggle="dropdown" aria-haspopup="listbox" aria-expanded="false" aria-label="Choisir la région, actuellement Djibouti">
            <span class="sr-only">Djibouti</span>
            <span class="roll-window" aria-hidden="true"><span class="roll-track">${rollWords}</span></span>
            <i class="fi fi-chevron-down" aria-hidden="true"></i>
          </button>
          <span class="city-menu dropdown-menu" role="listbox" aria-label="Choisir une région">${menuButtons}</span>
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
    ? `<img src="${escapeHtml(category.icon)}" alt="" width="24" height="24" loading="lazy" decoding="async">`
    : `<i class="fi fi-list" aria-hidden="true"></i>`;
  return `<a href="/categorie/${escapeHtml(getCategorySlug(category.name))}" class="cat-tile"><span class="cat-icon-circle">${icon}</span><span class="cat-tile-title">${escapeHtml(category.name)}</span></a>`;
}

function plusCategories(categories) {
  const links = categories
    .map((category) => {
      const icon = category.icon
        ? `<img src="${escapeHtml(category.icon)}" alt="" width="16" height="16" loading="lazy" decoding="async">`
        : `<i class="fi fi-list" aria-hidden="true" style="width:16px;text-align:center;color:var(--blue)"></i>`;
      return `<li><a class="dropdown-item" href="/categorie/${escapeHtml(getCategorySlug(category.name))}" role="menuitem">${icon}${escapeHtml(category.name)}</a></li>`;
    })
    .join("");
  return `<div class="plus-wrap dropdown">
    <button type="button" class="cat-tile" id="plus-toggle" style="width:100%" aria-haspopup="true" aria-expanded="false" data-bs-toggle="dropdown">
      <span class="cat-icon-circle" aria-hidden="true"><i class="fi fi-dots-horisontal"></i></span>
      <span class="cat-tile-title">Plus</span>
    </button>
    <ul class="dropdown-menu plus-panel" aria-labelledby="plus-toggle">${links}</ul>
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
        <div class="recent-thumb">${business.image ? `<img src="${escapeHtml(business.image)}" alt="${escapeHtml(business.name)}" loading="lazy" decoding="async">` : ""}</div>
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
      <div class="cta-media"><img src="/assets/background/cta-handshake.png" alt="Partenaires se serrant la main lors d'une réunion" loading="lazy" decoding="async"></div>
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
        <img src="/assets/business/new-2.jpeg" alt="Entreprises inscrites sur Yellow Djibouti" width="400" height="333" style="width:70%;height:auto" loading="lazy" decoding="async">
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
    <img src="/assets/about/01.jpg" alt="Yellow Djibouti — moteur de recherche des entreprises" width="800" height="800" style="width:100%;height:auto" loading="lazy" decoding="async">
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
      <img src="${escapeHtml(plan.icon)}" alt="" width="54" height="54" class="plan-icon" loading="lazy" decoding="async">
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
    <img src="/assets/pricing/how-it-work.jpeg" alt="Comment ça marche" width="700" height="700" style="width:100%;height:auto;border-radius:0.5rem" loading="lazy" decoding="async">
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
    <div class="contact-split-media"><img src="/assets/about/contact.jpeg" alt="Contacter Yellow Djibouti" loading="lazy" decoding="async"></div>
    <div class="contact-split-form">
      <form class="form-card" id="contact-form">
        <h2 style="margin-bottom:1.2rem">Envoyer un message</h2>
        <div class="form-two-col">
          <div class="field"><label for="contact-name">Nom *</label><input class="input form-control" id="contact-name" name="name" required maxlength="255" autocomplete="name"></div>
          <div class="field"><label for="contact-email">Email *</label><input class="input form-control" id="contact-email" name="email" type="email" required maxlength="254" autocomplete="email" spellcheck="false"></div>
        </div>
        <div class="field"><label for="contact-subject">Sujet</label><input class="input form-control" id="contact-subject" name="subject" maxlength="512"></div>
        <div class="field"><label for="contact-message">Message *</label><textarea class="input form-control" id="contact-message" name="message" rows="5" required maxlength="5000"></textarea></div>
        <button type="submit" class="btn btn-yellow btn-lg"><i class="fi fi-send" aria-hidden="true"></i> <span class="submit-label" data-idle="Envoyer">Envoyer</span></button>
      </form>
    </div>
  </div>
</div>`;
}

export function loginBody() {
  return `<div class="yd-container narrow-wrap">
  <div class="text-center" style="margin-bottom:1.4rem"><img src="/assets/logo/yellowdjlogo2.png" alt="Yellow Djibouti" width="140" height="45" style="margin-inline:auto" fetchpriority="high"></div>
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
    <div class="field"><label for="ins-name">Nom de l'entreprise *</label><input class="input form-control" id="ins-name" name="business_name" required maxlength="255" autocomplete="organization" placeholder="Ex : Restaurant Le Palmier…"></div>
    <div class="form-two-col">
      <div class="field"><label for="ins-category">Catégorie *</label>
        <select class="input form-control" id="ins-category" name="category_id" required>
          <option value="" disabled selected>Choisir une catégorie</option>
          ${options}
        </select>
      </div>
      <div class="field"><label for="ins-phone">Téléphone (WhatsApp) *</label><input class="input form-control" id="ins-phone" name="phone" type="tel" required maxlength="32" autocomplete="tel" placeholder="+253 77 00 00 00…"></div>
    </div>
    <div class="form-two-col">
      <div class="field"><label for="ins-email">Email *</label><input class="input form-control" id="ins-email" name="email" type="email" required maxlength="254" autocomplete="email" spellcheck="false" placeholder="contact@entreprise.dj…"></div>
      <div class="field"><label for="ins-website">Site web</label><input class="input form-control" id="ins-website" name="website" type="url" maxlength="512" autocomplete="url" spellcheck="false" placeholder="https://…"></div>
    </div>
    <div class="field"><label for="ins-address">Adresse de l'entreprise *</label><input class="input form-control" id="ins-address" name="address" required maxlength="512" placeholder="Quartier, ville…"></div>
    <div class="field"><label for="ins-description">Description de l'entreprise</label><textarea class="input form-control" id="ins-description" name="description" rows="4" maxlength="5000" placeholder="Présentez votre activité, vos services…"></textarea></div>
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

function jsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

export function businessBody(business, related) {
  const canonical = `${SITE_URL}/business/${business.slug}`;
  const phone = telHref(business.phone);
  const whatsapp = whatsappHref(business.whatsapp);
  const directionsUrl = business.coords
    ? `https://www.google.com/maps/dir/?api=1&destination=${business.coords.lat},${business.coords.lng}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${business.name} ${business.address}`)}`;
  const socialMeta = {
    facebook: { label: "Facebook", className: "share-fb", icon: "fi fi-facebook", style: "" },
    instagram: { label: "Instagram", className: "", icon: "fi fi-instagram", style: ' style="background:#e1306c"' },
    linkedin: { label: "LinkedIn", className: "share-li", icon: "fi fi-linkedin", style: "" },
    x: { label: "X (Twitter)", className: "share-tw", icon: "fi fi-twitter", style: "" },
  };
  const socialEntries = business.socials
    ? Object.entries(business.socials).filter(([, url]) => url)
    : [];
  const localBusinessLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: business.name,
    description: business.description,
    url: canonical,
    ...(business.image ? { image: `${SITE_URL}${business.image}` } : {}),
    ...(business.phone ? { telephone: business.phone } : {}),
    ...(business.email ? { email: business.email } : {}),
    ...(business.website ? { url: business.website } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: business.address,
      addressLocality: "Djibouti",
      addressCountry: "DJ",
    },
    ...(business.coords ? { geo: { "@type": "GeoCoordinates", latitude: business.coords.lat, longitude: business.coords.lng } } : {}),
    ...(socialEntries.length > 0 ? { sameAs: socialEntries.map(([, url]) => url) } : {}),
    ...(business.rating !== null && business.reviewsCount > 0
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: business.rating, reviewCount: business.reviewsCount } }
      : {}),
  };
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: business.category, item: `${SITE_URL}/categorie/${getCategorySlug(business.category)}` },
      { "@type": "ListItem", position: 3, name: business.name, item: canonical },
    ],
  };
  const shareLinks = [
    { label: "Partager sur Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonical)}`, className: "share-fb", icon: "fi fi-facebook" },
    { label: "Partager sur Twitter", href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(canonical)}&text=${encodeURIComponent(business.name)}`, className: "share-tw", icon: "fi fi-twitter" },
    { label: "Partager sur LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(canonical)}`, className: "share-li", icon: "fi fi-linkedin" },
    { label: "Partager sur WhatsApp", href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${business.name} ${canonical}`)}`, className: "share-wa", icon: "fi fi-whatsapp" },
  ];
  const shareRow = shareLinks
    .map((l) => `<a class="share-btn ${escapeHtml(l.className)}" href="${escapeHtml(l.href)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(l.label)}" title="${escapeHtml(l.label)}"><i class="${escapeHtml(l.icon)}" aria-hidden="true"></i></a>`)
    .join("");
  const ratingLine = business.rating !== null && business.reviewsCount > 0
    ? `<ul class="rating-line"><li><i class="fi fi-star-filled" aria-hidden="true" style="color:var(--star)"></i> <b>${escapeHtml(formatRatingFr(business.rating))}</b> <span class="text-muted">(${escapeHtml(formatNumberFr(business.reviewsCount))} critiques)</span></li></ul>`
    : "";
  const galleryMain = business.image
    ? `<div class="gallery-main"><button type="button" class="gallery-open" data-bs-toggle="modal" data-bs-target="#bizGalleryModal" data-img="${escapeHtml(business.image)}" data-alt="${escapeHtml(business.name)}" aria-label="Voir la photo de ${escapeHtml(business.name)}"><img src="${escapeHtml(business.image)}" alt="${escapeHtml(business.name)}" fetchpriority="high"></button></div>`
    : "";
  const galleryThumbs = business.gallery && business.gallery.length > 0
    ? `<div class="gallery-thumbs" aria-label="Photos de ${escapeHtml(business.name)}">${business.gallery.map((src) => `<button type="button" class="gallery-thumb gallery-open" data-bs-toggle="modal" data-bs-target="#bizGalleryModal" data-img="${escapeHtml(src)}" data-alt="Photo de ${escapeHtml(business.name)}" aria-label="Voir la photo de ${escapeHtml(business.name)}"><img src="${escapeHtml(src)}" alt="Photo de ${escapeHtml(business.name)}" loading="lazy" decoding="async"></button>`).join("")}</div>`
    : "";
  const paragraphs = (business.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  const reviewSummary = business.reviewsCount > 0 && business.rating !== null
    ? `<div class="review-summary">
        <div>
          <div class="review-score">${escapeHtml(formatRatingFr(business.rating))}<span style="font-size:1.1rem;color:var(--muted)">/5</span></div>
          ${stars(business.rating, "1.3rem")}
          <div class="text-muted">${escapeHtml(formatNumberFr(business.reviewsCount))} avis</div>
        </div>
        ${business.reviewsCount === 1 ? `<div class="review-bars">${[5, 4, 3, 2, 1].map((star) => {
          const pct = star === Math.round(business.rating ?? 0) ? 100 : 0;
          return `<div class="review-bar-row"><span class="bar-label">${star}</span><span class="review-bar"><span class="review-bar-fill" style="display:block;width:${pct}%"></span></span><span class="text-muted">${pct}%</span></div>`;
        }).join("")}</div>` : ""}
      </div>`
    : `<p class="text-muted">Aucun avis pour le moment. Soyez le premier à laisser un avis !</p>`;
  const starButtons = [5, 4, 3, 2, 1]
    .map((v) => `<button type="button" role="radio" aria-checked="false" aria-label="${v} étoile${v > 1 ? "s" : ""}" data-star="${v}"><i class="fi fi-star-filled" aria-hidden="true"></i></button>`)
    .join("");
  const reviewForm = `<div>
      <form class="form-card" id="laisser-avis" data-slug="${escapeHtml(business.slug)}" data-business-name="${escapeHtml(business.name)}">
        <h3 style="margin-bottom:1.2rem">Laisser un avis</h3>
        <div class="form-two-col">
          <div class="field"><label for="review-name">Nom *</label><input class="input form-control" id="review-name" name="name" required maxlength="255" autocomplete="name" placeholder="Ex : Amina Ali…"></div>
          <div class="field"><label for="review-email">Email *</label><input class="input form-control" id="review-email" name="email" type="email" required maxlength="254" autocomplete="email" placeholder="Ex : amina@exemple.com…"></div>
        </div>
        <div class="field">
          <span id="review-rating-label" style="display:block;font-weight:600;margin-bottom:0.35rem;color:var(--ink-strong)">Note *</span>
          <span class="star-input" role="radiogroup" aria-labelledby="review-rating-label">${starButtons}</span>
          <span class="text-muted" id="review-rating-value" style="margin-inline-start:0.6rem" hidden></span>
        </div>
        <div class="field"><label for="review-text">Avis *</label><textarea class="input form-control" id="review-text" name="review" rows="4" required maxlength="2000" placeholder="Veuillez écrire votre avis."></textarea></div>
        <button type="submit" class="btn btn-blue">Soumettre un avis</button>
        <p id="review-error" role="alert" style="color:#b42318;font-size:0.9rem;margin-top:0.6rem;margin-bottom:0" hidden></p>
      </form>
      <div id="reviews-list"></div>
    </div>`;
  const relatedSection = related.length > 0
    ? `<section aria-label="Entreprises similaires" style="margin-top:2.5rem">
        <h2 class="section-title" style="margin-bottom:1.2rem">Entreprises similaires</h2>
        <div class="featured-viewport"><div class="featured-track">${related.map((b) => bizCard({ ...b, district: getBusinessDistrict(b) })).join("")}</div></div>
      </section>`
    : "";
  const sideRating = business.rating !== null && business.reviewsCount > 0
    ? `<div class="text-muted" style="font-size:0.9rem"><i class="fi fi-star-filled" aria-hidden="true" style="color:var(--star)"></i> <b style="color:var(--ink-strong)">${escapeHtml(formatRatingFr(business.rating))}</b> (${escapeHtml(formatNumberFr(business.reviewsCount))} critiques)</div>`
    : "";
  const contactActions = [
    phone ? `<a href="${escapeHtml(phone)}" class="btn btn-outline-blue"><i class="fi fi-phone" aria-hidden="true"></i> Appeler-Nous</a>` : "",
    whatsapp ? `<a href="${escapeHtml(whatsapp)}" class="btn btn-green" target="_blank" rel="noopener noreferrer"><i class="fi fi-whatsapp" aria-hidden="true"></i> WhatsApp</a>` : "",
    business.email ? `<a href="mailto:${escapeHtml(business.email)}" class="btn btn-outline-blue"><i class="fi fi-mail" aria-hidden="true"></i> Envoyer nous un email</a>` : "",
  ].join("");
  const hours = business.hours && business.hours.length > 0
    ? `<h3 style="margin-top:1.1rem">Horaires</h3><ul class="hours-list">${business.hours.map((line) => `<li><i class="fi fi-clock" aria-hidden="true" style="color:var(--blue);margin-inline-end:0.45rem"></i>${escapeHtml(line)}</li>`).join("")}</ul>`
    : "";
  const socials = socialEntries.length > 0
    ? `<h3 style="margin-top:1.1rem">Réseaux sociaux</h3><div class="share-row" style="margin-bottom:0.4rem">${socialEntries.map(([key, url]) => {
        const meta = socialMeta[key];
        if (!meta) return "";
        return `<a class="share-btn ${escapeHtml(meta.className)}"${meta.style} href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(business.name)} sur ${escapeHtml(meta.label)}" title="${escapeHtml(meta.label)}"><i class="${escapeHtml(meta.icon)}" aria-hidden="true"></i></a>`;
      }).join("")}</div>`
    : "";
  const website = business.website
    ? `<ul class="contact-list" style="margin-bottom:0"><li><i class="fi fi-globe" aria-hidden="true"></i><a href="${escapeHtml(business.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(business.website)}</a></li></ul>`
    : "";
  const mapAvatar = business.image
    ? `<span class="map-avatar"><img src="${escapeHtml(business.image)}" alt="" loading="lazy" decoding="async"></span>`
    : "";
  const actionBar = `<div class="detail-actionbar" role="navigation" aria-label="Contacter ${escapeHtml(business.name)}">
    ${phone ? `<a class="btn btn-blue" href="${escapeHtml(phone)}"><i class="fi fi-phone" aria-hidden="true"></i> Appeler</a>` : ""}
    ${whatsapp ? `<a class="btn btn-green" href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener noreferrer"><i class="fi fi-whatsapp" aria-hidden="true"></i> WhatsApp</a>` : ""}
    <a class="btn btn-outline-blue" href="${escapeHtml(directionsUrl)}" target="_blank" rel="noopener noreferrer"><i class="fi fi-map-pin" aria-hidden="true"></i> Itinéraire</a>
  </div>`;
  const hasGallery = Boolean(business.image) || (business.gallery && business.gallery.length > 0);
  const galleryModal = hasGallery
    ? `<div class="modal fade" id="bizGalleryModal" tabindex="-1" aria-labelledby="bizGalleryModalLabel" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered modal-xl">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="modal-title fs-6" id="bizGalleryModalLabel">${escapeHtml(business.name)}</h2>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fermer"></button>
      </div>
      <div class="modal-body text-center">
        <img id="bizGalleryImg" src="${escapeHtml(business.image || business.gallery[0])}" alt="${escapeHtml(business.name)}" class="img-fluid">
      </div>
    </div>
  </div>
</div>`
    : "";
  const reviewToast = `<div class="toast-container position-fixed bottom-0 end-0 p-3">
  <div id="reviewToast" class="toast" role="status" aria-live="polite" aria-atomic="true">
    <div class="d-flex">
      <div class="toast-body">Merci ! Votre avis a été publié sur cette page.</div>
      <button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Fermer"></button>
    </div>
  </div>
</div>`;

  return `<div class="yd-container">
  <nav aria-label="Fil d'Ariane"><ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="/">Accueil</a></li>
    <li class="breadcrumb-item"><a href="/categorie/${escapeHtml(getCategorySlug(business.category))}">${escapeHtml(business.category)}</a></li>
  </ol></nav>
  <script type="application/ld+json">${jsonLd(localBusinessLd)}</script>
  <script type="application/ld+json">${jsonLd(breadcrumbLd)}</script>
  <h1 class="detail-title">${escapeHtml(business.name)}</h1>
  <div class="share-row">${shareRow}</div>
  <div class="detail-tabs"><a href="#info">Info</a><a href="#avis">Avis</a></div>
  <div class="detail-grid">
    <div>
      <section id="info" aria-label="Informations">
        <h2 class="h4" style="font-size:1.3rem">A Propos</h2>
        ${ratingLine}
        ${galleryMain}
        ${galleryThumbs}
        <div class="desc-paras">${paragraphs}</div>
      </section>
      <section id="avis" aria-label="Avis" style="margin-top:2.5rem">
        <h2 style="font-size:1.3rem">Avis</h2>
        ${reviewSummary}
        ${reviewForm}
      </section>
      ${relatedSection}
    </div>
    <aside aria-label="Coordonnées">
      <div class="side-card">
        <div class="side-card-head">
          <div class="side-thumb">${business.image ? `<img src="${escapeHtml(business.image)}" alt="" loading="lazy" decoding="async">` : ""}</div>
          <div>
            <h2>${escapeHtml(business.name)}</h2>
            ${sideRating}
          </div>
        </div>
        <div class="side-card-body">
          <h3>Contacts :</h3>
          <ul class="contact-list"><li><i class="fi fi-map-pin" aria-hidden="true"></i><span><u>${escapeHtml(business.address)}</u></span></li></ul>
          <div class="contact-actions">${contactActions}</div>
          ${hours}
          ${socials}
          ${website}
        </div>
      </div>
      <p style="margin-top:1rem;font-size:0.92rem"><a href="mailto:support@yellowdjibouti.com?subject=${escapeHtml(encodeURIComponent(`Mise à jour de la fiche ${business.name}`))}"><i class="fi fi-edit" aria-hidden="true"></i> Signaler une erreur ou mettre à jour cette fiche</a></p>
      <div class="map-box" style="margin-top:1.2rem">
        <img src="/assets/business/map-dj.png" alt="Carte de Djibouti" width="640" height="420" style="width:100%;height:210px;object-fit:cover" loading="lazy" decoding="async">
        <div class="map-center">
          ${mapAvatar}
          <a class="btn btn-blue btn-sm" href="${escapeHtml(directionsUrl)}" target="_blank" rel="noopener noreferrer">Voir sur Google Maps</a>
        </div>
      </div>
      ${actionBar}
    </aside>
  </div>
  ${galleryModal}
  ${reviewToast}
</div>`;
}

export function blogIndexBody(posts) {
  const cards = posts
    .map(
      (post) => `<article class="blog-card">
        <a href="/blog/${escapeHtml(post.slug)}" class="blog-card-img" aria-label="${escapeHtml(post.title)}">${post.image ? `<img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" loading="lazy" decoding="async">` : ""}</a>
        <div class="blog-card-body">
          <a href="/blog/${escapeHtml(post.slug)}" class="blog-cat">${escapeHtml(post.category)}</a>
          <h2 class="blog-card-title"><a href="/blog/${escapeHtml(post.slug)}">${escapeHtml(post.title)}</a></h2>
          <div class="blog-meta">
            <i class="fi fi-user" aria-hidden="true"></i><span>${escapeHtml(post.author)}</span>
            <span aria-hidden="true">·</span>
            <i class="fi fi-calendar-alt" aria-hidden="true"></i><span>${escapeHtml(formatDateFr(post.dateISO || post.date))}</span>
          </div>
        </div>
      </article>`,
    )
    .join("");
  return `<div class="yd-container">
  ${breadcrumb([{ label: "Accueil", href: "/" }, { label: "Blog" }])}
  <h1 style="font-size:clamp(1.8rem,3vw,2.4rem);margin-bottom:1.8rem">Actualités &amp; Perspectives</h1>
  <div class="blog-grid">${cards}</div>
</div>`;
}


function articleBodyHtml(contentHtml) {
  const text = String(contentHtml ?? "");
  if (/<[a-z][\s>]/i.test(text)) return text;
  // Harvested text may carry HTML entities (&nbsp; separators etc.) — decode
  // first (amp last to avoid double-decoding), then re-escape on output.
  const decoded = text
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&amp;/gi, "&");
  const normalized = decoded.replace(/\r\n?/g, "\n");
  let parts;
  if (normalized.includes("\n")) {
    parts = normalized.split(/\n\s*\n/).flatMap((chunk) => chunk.split(/\n+/));
  } else {
    parts = normalized.split(/ {3,}(?!\s*:)/);
  }
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (isHeadingLike(p) ? `<p><strong>${escapeHtml(p)}</strong></p>` : `<p>${escapeHtml(p)}</p>`))
    .join("");
}

/**
 * Heading-like segments (subheadings were bold in the source articles):
 * numbered headings ("1. …", ≤14 words) and short standalone lines
 * (≤8 words, no sentence-final punctuation). Excludes list items ("- …"),
 * lead-in lines ending ":", short sentences ending ".", and bylines ("Par …").
 */
function isHeadingLike(p) {
  if (/^-/.test(p) || /^par\s/i.test(p)) return false;
  const words = p.split(/\s+/);
  if (/^\d+\.\s+/.test(p)) return words.length <= 14;
  if (words.length > 8 || /[.!?:]$/.test(p)) return false;
  // Fragments (lowercase start, or dangling function word at the end) are
  // mid-sentence pieces from the space-split harvest, not headings.
  if (!/^[A-ZÀ-ÖØ-Þ]/.test(p)) return false;
  const last = words[words.length - 1].toLowerCase();
  return !["de", "des", "du", "la", "le", "les", "et", "à", "au", "aux", "pour", "dans", "sur", "un", "une", "par"].includes(last);
}

export function blogPostBody(post) {
  return `<div class="yd-container">
  <nav aria-label="Fil d'Ariane"><ol class="breadcrumb">
    <li class="breadcrumb-item"><a href="/blog">Blog</a></li>
    <li class="breadcrumb-item"><a href="/">Accueil</a></li>
  </ol></nav>
  <article class="article-body">
    <h1 style="font-size:clamp(1.6rem,3vw,2.2rem)">${escapeHtml(post.title)}</h1>
    ${post.image ? `<div class="article-hero-img"><img src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" fetchpriority="high"></div>` : ""}
    <div class="article-meta">
      <a href="/blog" class="blog-cat">${escapeHtml(post.category)}</a>
      <span class="blog-meta"><i class="fi fi-calendar-alt" aria-hidden="true"></i> ${escapeHtml(formatDateFr(post.dateISO || post.date))}</span>
      <span class="blog-meta"><i class="fi fi-user" aria-hidden="true"></i> ${escapeHtml(post.author)}</span>
    </div>
    <div>${articleBodyHtml(post.contentHtml)}</div>
    <p style="margin-top:2rem"><a href="/blog" class="btn btn-outline-blue"><i class="fi fi-arrow-left" aria-hidden="true"></i> Retour au blog</a></p>
  </article>
</div>`;
}

export function notFoundBody() {
  return `<div class="yd-container notfound">
  <h1>404 — Page introuvable</h1>
  <p>La page que vous cherchez n'existe pas ou a été déplacée.</p>
  <a href="/" class="btn btn-yellow btn-lg">Retour à l'accueil</a>
</div>`;
}
