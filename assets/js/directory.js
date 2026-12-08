// Directory explorer (port of DirectoryExplorer.tsx): live search/filter/sort
// over dist/assets/data/directory.json with URL-synced state (debounced).
// Requires http(s) hosting — fetch() cannot load JSON from file:// pages.
import { filterBusinesses } from "./directory-core.mjs";

const PAGE_SIZE = 20;
const QUICK_CATEGORY_NAMES = ["Hôtel", "Restaurant", "Clinique", "Pharmacie", "Banque", "Informatique et bureautique"];
const SORT_OPTIONS = [
  { value: "relevance", label: "Pertinence" },
  { value: "rating", label: "Mieux notés" },
  { value: "az", label: "Nom A → Z" },
];
const SORT_VALUES = SORT_OPTIONS.map((o) => o.value);

/* Local ports of src/lib/format.ts helpers (kept in sync; tested via data tests). */
function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function formatNumberFr(value) {
  return new Intl.NumberFormat("fr-FR").format(value);
}
function formatRatingFr(value) {
  return new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 1 }).format(value);
}
function normalizeDjiboutiPhone(phone) {
  if (!phone) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 8) digits = "253" + digits;
  return digits.length >= 8 ? digits : null;
}
function telHref(phone) {
  const digits = normalizeDjiboutiPhone(phone);
  return digits ? "tel:+" + digits : null;
}
function whatsappHref(whatsapp) {
  const digits = normalizeDjiboutiPhone(whatsapp);
  if (!digits) return null;
  return "https://wa.me/" + digits + "?text=" + encodeURIComponent("Bonjour, je vous contacte depuis Yellow Djibouti.");
}

// Guarded so Node tests can import the pure helpers (bizRow/readInitialState)
// without a DOM; in the browser this module only runs on explorer pages.
const root = typeof document !== "undefined" ? document.getElementById("directory-explorer") : null;
if (root) init(root);

async function init(rootEl) {
  const els = {
    form: rootEl.querySelector(".dir-search"),
    category: rootEl.querySelector("#dir-category"),
    keyword: rootEl.querySelector("#dir-keyword"),
    chips: rootEl.querySelector(".quick-chips"),
    region: rootEl.querySelector("#dir-region"),
    district: rootEl.querySelector("#dir-district"),
    sort: rootEl.querySelector("#dir-sort"),
    contact: rootEl.querySelector("#dir-contact"),
    clear: rootEl.querySelector("#dir-clear"),
    count: rootEl.querySelector(".dir-count"),
    results: rootEl.querySelector("#dir-results"),
    loadMoreWrap: rootEl.querySelector(".load-more-wrap"),
    loadMore: rootEl.querySelector("#dir-load-more"),
  };
  els.results.innerHTML = `<div class="form-card text-center"><p style="margin:0">Chargement de l'annuaire…</p></div>`;

  let data;
  try {
    const response = await fetch("/assets/data/directory.json");
    if (!response.ok) throw new Error("directory.json answered " + response.status);
    data = await response.json();
  } catch (err) {
    els.results.innerHTML = `<div class="form-card text-center"><h2>Annuaire indisponible</h2><p style="margin:0">Le répertoire n'a pas pu être chargé. Cette page a besoin d'être servie en http(s) — rechargez la page ou réessayez depuis l'accueil.</p></div>`;
    return;
  }

  populateFilters(data, els);
  const defaultCategoryId = rootEl.dataset.categoryId ? Number(rootEl.dataset.categoryId) : null;
  let state = readInitialState(data, defaultCategoryId);
  let visibleCount = PAGE_SIZE;
  let syncTimer = 0;

  function resetVisible() { visibleCount = PAGE_SIZE; }

  function hasActiveFilters(s) {
    return s.query.trim() !== "" || s.categoryId !== null || s.district !== null ||
      s.region !== null || s.contactOnly || s.sort !== "relevance";
  }

  function scheduleSync() {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      const params = new URLSearchParams();
      if (state.query.trim()) params.set("q", state.query.trim());
      if (state.categoryId !== null) params.set("category", String(state.categoryId));
      if (state.district) params.set("district", state.district);
      if (state.region) params.set("region", state.region);
      if (state.contactOnly) params.set("contact", "1");
      if (state.sort !== "relevance") params.set("sort", state.sort);
      const base = window.location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "") || "/";
      const qs = params.toString();
      const target = qs ? base + "?" + qs : base;
      if (target !== window.location.pathname.replace(/\/index\.html$/, "").replace(/\/$/, "") + window.location.search) {
        window.history.replaceState(null, "", target);
      }
    }, 350);
  }

  function render() {
    const filtered = filterBusinesses(data.businesses, state);
    const visible = filtered.slice(0, visibleCount);

    els.count.innerHTML =
      escapeHtml(formatNumberFr(filtered.length)) + " Entreprises" +
      (state.region ? ` <span class="text-muted">· Région : ${escapeHtml(state.region)}</span>` : "") +
      (state.district ? ` <span class="text-muted">· ${escapeHtml(state.district)}</span>` : "");
    els.clear.hidden = !hasActiveFilters(state);

    // Quick chips active state
    els.chips.querySelectorAll(".quick-chip").forEach((chip) => {
      const active = Number(chip.dataset.categoryId) === state.categoryId;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });

    if (filtered.length === 0) {
      const links = data.categories.slice(0, 6)
        .map((c) => `<a class="quick-chip" href="/categorie/${escapeHtml(c.slug)}">${escapeHtml(c.name)}</a>`)
        .join("");
      els.results.innerHTML = `<div class="form-card text-center">
        <h2>Aucune entreprise trouvée</h2>
        <p>Essayez un autre mot-clé, un autre quartier, ou parcourez une catégorie :</p>
        <p style="display:flex;flex-wrap:wrap;gap:0.5rem;justify-content:center;margin-bottom:1rem">${links}</p>
        <button type="button" class="btn btn-blue" data-action="clear">Réinitialiser les filtres</button>
      </div>`;
    } else {
      els.results.innerHTML = `<div>${visible.map(bizRow).join("")}</div>`;
    }
    els.loadMoreWrap.hidden = !(visibleCount < filtered.length);
  }

  function applyState(stateToApply) {
    state = stateToApply;
    els.keyword.value = state.query;
    els.category.value = state.categoryId === null ? "" : String(state.categoryId);
    els.region.value = state.region || "";
    els.district.value = state.district || "";
    els.sort.value = state.sort;
    els.contact.checked = state.contactOnly;
    resetVisible();
    render();
    scheduleSync();
  }

  function update(patch) {
    state = { ...state, ...patch };
    resetVisible();
    render();
    scheduleSync();
  }

  function clearAll() {
    // Parity with the React clearAll: every filter resets, category included
    // (reloading a category landing re-applies its category from the route).
    applyState(emptyFilterState());
  }

  /* Events (mirroring the React handlers) */
  els.form.addEventListener("submit", (event) => { event.preventDefault(); resetVisible(); render(); });
  els.category.addEventListener("change", () => update({ categoryId: els.category.value === "" ? null : Number(els.category.value) }));
  els.keyword.addEventListener("input", () => update({ query: els.keyword.value }));
  els.region.addEventListener("change", () => update({ region: els.region.value === "" ? null : els.region.value }));
  els.district.addEventListener("change", () => update({ district: els.district.value === "" ? null : els.district.value }));
  els.sort.addEventListener("change", () => update({ sort: els.sort.value }));
  els.contact.addEventListener("change", () => update({ contactOnly: els.contact.checked }));
  els.clear.addEventListener("click", clearAll);
  els.loadMore.addEventListener("click", () => { visibleCount += PAGE_SIZE; render(); });
  els.chips.addEventListener("click", (event) => {
    const chip = event.target.closest(".quick-chip");
    if (!chip) return;
    const id = Number(chip.dataset.categoryId);
    update({ categoryId: state.categoryId === id ? null : id });
    els.category.value = state.categoryId === null ? "" : String(state.categoryId);
  });
  els.results.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="clear"]')) clearAll();
  });
  window.addEventListener("popstate", () => {
    // Browser Back/Forward: re-read state from the URL (parity with the
    // React initialKey re-sync).
    const next = readInitialState(data, defaultCategoryId);
    state = next;
    els.keyword.value = state.query;
    els.category.value = state.categoryId === null ? "" : String(state.categoryId);
    els.region.value = state.region || "";
    els.district.value = state.district || "";
    els.sort.value = state.sort;
    els.contact.checked = state.contactOnly;
    resetVisible();
    render();
  });

  applyState(state);
}

/** The cleared-filter state ("Tout effacer"), as in DirectoryExplorer.tsx. */
function emptyFilterState() {
  return { query: "", categoryId: null, district: null, region: null, contactOnly: false, sort: "relevance" };
}

function readInitialState(data, defaultCategoryId, search) {
  const params = new URLSearchParams(
    search ?? (typeof window !== "undefined" ? window.location.search : ""),
  );
  const rawCategory = params.get("category") ?? params.get("category_id");
  const parsed = rawCategory ? Number(rawCategory) : null;
  const categoryId =
    parsed !== null && Number.isInteger(parsed) && data.categories.some((c) => c.id === parsed)
      ? parsed
      : defaultCategoryId;
  const district = params.get("district");
  const region = params.get("region");
  const sort = params.get("sort");
  return {
    query: params.get("q") ?? params.get("keyword") ?? "",
    categoryId,
    district: district && data.districts.some((d) => d.name === district) ? district : null,
    region: region && data.regions.includes(region) ? region : null,
    contactOnly: params.get("contact") === "1",
    sort: SORT_VALUES.includes(sort) ? sort : "relevance",
  };
}

function populateFilters(data, els) {
  // Category select, grouped (CATEGORY_GROUP_ORDER, empty groups dropped)
  const grouped = data.groups
    .map((group) => ({ group, items: data.categories.filter((c) => c.group === group) }))
    .filter((g) => g.items.length > 0);
  els.category.innerHTML =
    `<option value="">Catégorie</option>` +
    grouped.map((g) =>
      `<optgroup label="${escapeHtml(g.group)}">` +
      g.items.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${escapeHtml(formatNumberFr(c.count))})</option>`).join("") +
      `</optgroup>`,
    ).join("");

  // Quick chips
  const chips = QUICK_CATEGORY_NAMES
    .map((name) => data.categories.find((c) => c.name === name))
    .filter(Boolean);
  els.chips.innerHTML = chips
    .map((c) => `<button type="button" class="quick-chip" data-category-id="${escapeHtml(c.id)}" aria-pressed="false">${escapeHtml(c.name)}</button>`)
    .join("");

  // Region + district selects
  els.region.innerHTML =
    `<option value="">Toutes les régions</option>` +
    data.regions.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join("");
  els.district.innerHTML =
    `<option value="">Tous les quartiers</option>` +
    data.districts.map((d) => `<option value="${escapeHtml(d.name)}">${escapeHtml(d.name)} (${escapeHtml(formatNumberFr(d.count))})</option>`).join("");
}

function bizRow(business) {
  const phone = telHref(business.phone);
  const whatsapp = whatsappHref(business.whatsapp);
  const media = business.image
    ? `<img src="${escapeHtml(business.image)}" alt="${escapeHtml(business.name)}" loading="lazy" decoding="async">`
    : `<span class="biz-media-placeholder" aria-hidden="true"><i class="fi fi-building"></i></span>`;
  return `<article class="biz-row">
    <a href="/business/${escapeHtml(business.slug)}" class="biz-row-media" aria-label="${escapeHtml(business.name)}">${media}</a>
    <div class="biz-row-body">
      <h2 class="biz-row-title truncate"><a href="/business/${escapeHtml(business.slug)}">${escapeHtml(business.name)}</a></h2>
      <div class="biz-row-meta">
        <span class="meta-item"><i class="fi fi-cash" aria-hidden="true"></i><a class="cat-link" href="/categorie/${escapeHtml(business.categorySlug)}">${escapeHtml(business.category)}</a></span>
        <span class="meta-item"><i class="fi fi-map-pin" aria-hidden="true"></i><span class="truncate" style="max-width:340px">${escapeHtml(business.district)}</span></span>
        <span class="meta-item biz-row-rating"><i class="fi fi-star-filled" aria-hidden="true"></i> ${escapeHtml(formatRatingFr(business.rating ?? 0))} <span class="text-muted">(${escapeHtml(formatNumberFr(business.reviewsCount))} avis)</span></span>
      </div>
      <div class="biz-actions">
        ${phone ? `<a class="btn btn-outline-blue btn-sm biz-icon-btn" href="${escapeHtml(phone)}" aria-label="Appeler ${escapeHtml(business.name)}"><i class="fi fi-phone" aria-hidden="true"></i></a>` : ""}
        ${whatsapp ? `<a class="btn btn-green btn-sm biz-icon-btn" href="${escapeHtml(whatsapp)}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ${escapeHtml(business.name)}"><i class="fi fi-whatsapp" aria-hidden="true"></i></a>` : ""}
        <a class="btn btn-neu btn-sm" href="/business/${escapeHtml(business.slug)}">Voir la fiche <i class="fi fi-arrow-long-right" aria-hidden="true"></i></a>
      </div>
    </div>
  </article>`;
}

// Exported for node:test regression coverage (escaping, null omission,
// deep-link parsing) — the browser ignores these.
export { bizRow, emptyFilterState, readInitialState };
