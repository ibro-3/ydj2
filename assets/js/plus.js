// "Plus" categories dropdown (port of PlusCategories.tsx).
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var wrap = document.querySelector(".plus-wrap");
    if (!wrap) return;
    var toggle = wrap.querySelector("#plus-toggle");
    var panel = wrap.querySelector(".plus-panel");
    var backdrop = wrap.querySelector(".plus-backdrop");
    if (!toggle || !panel) return;

    function setOpen(open) {
      panel.hidden = !open;
      if (backdrop) backdrop.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    }
    toggle.addEventListener("click", function () {
      setOpen(panel.hidden);
    });
    if (backdrop) {
      backdrop.addEventListener("click", function () {
        setOpen(false);
      });
    }
    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });
  });
})();
