// Home hero: region slot-roll + city picker + search (port of HomeHero.tsx).
(function () {
  var REGIONS = ["Djibouti", "Arta", "Ali Sabieh", "Dikhil", "Obock", "Tadjourah"];
  var ROLL_MS = 2800;

  document.addEventListener("DOMContentLoaded", function () {
    var picker = document.querySelector(".city-picker");
    if (!picker) return;
    var toggle = picker.querySelector(".city-toggle");
    var track = picker.querySelector(".roll-track");
    var menu = picker.querySelector(".city-menu");
    var srLabel = toggle.querySelector(".sr-only");
    var form = document.querySelector(".search-pill");
    var input = document.getElementById("hero-search");
    var submitBtn = form ? form.querySelector("button[type=submit]") : null;

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var selected = null; // pinned region; null = all (when pinned) / auto-roll (when not)
    var pinned = false;
    var rollIndex = 0;
    var cityOpen = false;
    var focused = false;

    function displayed() {
      return pinned ? (selected || "Djibouti") : REGIONS[rollIndex % REGIONS.length];
    }
    function trackIndex() {
      return pinned ? REGIONS.indexOf(selected || "Djibouti") : rollIndex;
    }
    function render(uploaded) {
      if (track) {
        track.style.transform = "translateY(-" + trackIndex() * 1.12 + "em)";
        track.classList.toggle("is-snapping", !!uploaded);
      }
      var label = displayed();
      if (srLabel) srLabel.textContent = label;
      toggle.setAttribute("aria-label", "Choisir la région, actuellement " + label);
      if (menu) {
        menu.querySelectorAll("button[role=option]").forEach(function (btn) {
          var value = btn.dataset.region || null;
          var checked = pinned && selected === value;
          btn.setAttribute("aria-checked", String(checked));
          btn.classList.toggle("is-selected", checked);
        });
      }
    }
    function setOpen(open) {
      cityOpen = open;
      picker.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (menu) menu.hidden = !open;
      render();
    }
    function selectRegion(region) {
      selected = region;
      pinned = true;
      setOpen(false);
      render();
    }

    toggle.addEventListener("click", function () {
      setOpen(!cityOpen);
    });
    if (menu) {
      menu.addEventListener("click", function (event) {
        var btn = event.target.closest("button[role=option]");
        if (!btn) return;
        selectRegion(btn.dataset.region || null);
      });
    }
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && cityOpen) setOpen(false);
    });

    // Auto-cycle the displayed region every ~2.8s while unpinned and closed.
    render();
    if (!reducedMotion) {
      setInterval(function () {
        if (pinned || cityOpen) return;
        rollIndex += 1;
        render();
        // Seamless loop: after rolling onto the duplicated first word, snap back.
        if (rollIndex === REGIONS.length) {
          setTimeout(function () {
            render(true);
            rollIndex = 0;
            render();
            setTimeout(function () {
              render(false);
            }, 60);
          }, 680);
        }
      }, ROLL_MS);
    }

    if (input && submitBtn) {
      function updateLabel() {
        submitBtn.textContent =
          focused || input.value.trim() !== "" ? "Chercher par mot clé" : "Chercher tout";
      }
      input.addEventListener("focus", function () {
        focused = true;
        updateLabel();
      });
      input.addEventListener("blur", function () {
        focused = false;
        updateLabel();
      });
      input.addEventListener("input", updateLabel);
    }

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var params = new URLSearchParams();
        var q = input ? input.value.trim() : "";
        if (q) params.set("q", q);
        if (pinned && selected) params.set("region", selected);
        var qs = params.toString();
        window.location.href = qs ? "/annuaire?" + qs : "/annuaire";
      });
    }
  });
})();
