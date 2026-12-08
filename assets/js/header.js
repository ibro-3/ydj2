// Mobile nav toggle + active-link marking (port of Header.tsx behavior).
(function () {
  function normalize(path) {
    var p = path.replace(/\/index\.html$/, "").replace(/\/$/, "");
    return p === "" ? "/" : p;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("main-nav");
    if (toggle && nav) {
      function close() {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Ouvrir le menu");
        var icon = toggle.querySelector(".fi");
        if (icon) icon.className = "fi fi-align-justify";
      }
      toggle.addEventListener("click", function () {
        var open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
        var icon = toggle.querySelector(".fi");
        if (icon) icon.className = open ? "fi fi-x" : "fi fi-align-justify";
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) close();
      });
    }

    var path = normalize(window.location.pathname);
    document.querySelectorAll("#main-nav .nav-link").forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) !== "/") return;
      var target = normalize(href);
      var active =
        target === "/"
          ? path === "/"
          : path === target || path.indexOf(target + "/") === 0;
      if (active) link.classList.add("is-active");
    });
  });
})();
