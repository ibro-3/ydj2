// Mobile nav is a Bootstrap collapse (data-bs-toggle on .nav-toggle, see
// render.mjs headerHtml); this script only handles icon swap, close-on-link,
// and active-link marking.
(function () {
  function normalize(path) {
    var p = path.replace(/\/index\.html$/, "").replace(/\/$/, "");
    return p === "" ? "/" : p;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("main-nav");
    if (toggle && nav) {
      function setIcon(open) {
        toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
        var icon = toggle.querySelector(".fi");
        if (icon) icon.className = open ? "fi fi-x" : "fi fi-align-justify";
      }
      nav.addEventListener("shown.bs.collapse", function () { setIcon(true); });
      nav.addEventListener("hidden.bs.collapse", function () { setIcon(false); });
      nav.addEventListener("click", function (event) {
        if (!event.target.closest("a")) return;
        if (window.bootstrap) {
          var instance = window.bootstrap.Collapse.getInstance(nav);
          if (instance) instance.hide();
        }
      });
    }

    var path = normalize(window.location.pathname);
    document.querySelectorAll("#main-nav .nav-link").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) !== "/") return;
      var target = normalize(href);
      var active =
        target === "/" ? path === "/" : path === target || path.indexOf(target + "/") === 0;
      if (active) link.classList.add("is-active");
    });
  });
})();
