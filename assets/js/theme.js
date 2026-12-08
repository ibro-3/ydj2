// Light/dark switch (port of ThemeToggle.tsx). The blocking init script in
// <head> (render.mjs THEME_INIT_SCRIPT) already applied the saved theme.
(function () {
  var THEME_COLORS = { light: "#ffffff", dark: "#23242b" };

  function syncButton() {
    var btn = document.getElementById("theme-toggle");
    if (!btn) return;
    var dark = document.documentElement.dataset.theme === "dark";
    btn.setAttribute("aria-pressed", String(dark));
    var label = dark ? "Mode clair" : "Mode sombre";
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }

  function toggle() {
    var next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.dataset.bsTheme = next;
    try {
      window.localStorage.setItem("ydj-theme", next);
    } catch (e) {
      /* storage unavailable (private mode) — theme still applies for this visit */
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", THEME_COLORS[next]);
    syncButton();
  }

  document.addEventListener("DOMContentLoaded", function () {
    syncButton();
    var btn = document.getElementById("theme-toggle");
    if (btn) btn.addEventListener("click", toggle);
  });
})();
