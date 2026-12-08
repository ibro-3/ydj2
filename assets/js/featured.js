// Featured rail: autoplay scroller with progress + end-state arrows
// (port of FeaturedCarousel.tsx). Deliberately NOT a Bootstrap carousel:
// Bootstrap slides are one-view-at-a-time, this is a multi-card rail.
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var viewport = document.querySelector(".featured-viewport");
    if (!viewport) return;
    var progressBar = document.querySelector(".carousel-progress");
    var progressFill = progressBar ? progressBar.querySelector("span") : null;
    var prevBtn = document.querySelector('[data-carousel="prev"]');
    var nextBtn = document.querySelector('[data-carousel="next"]');
    var hoverPaused = false;

    function stepSize() {
      var card = viewport.querySelector(":scope > .featured-track > :first-child");
      return card ? card.offsetWidth + 20 : 252;
    }
    function updateScrollState() {
      var max = viewport.scrollWidth - viewport.clientWidth;
      var progress = max > 0 ? viewport.scrollLeft / max : 0;
      if (progressFill) progressFill.style.width = Math.round(progress * 100) + "%";
      if (progressBar) progressBar.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      if (prevBtn) prevBtn.disabled = viewport.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = viewport.scrollLeft >= max - 4;
    }
    function scrollByStep(direction) {
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      viewport.scrollBy({ left: direction * stepSize(), behavior: reduced ? "auto" : "smooth" });
    }

    var raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateScrollState);
    }
    viewport.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateScrollState();

    if (prevBtn) prevBtn.addEventListener("click", function () { scrollByStep(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { scrollByStep(1); });

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      function pause() { hoverPaused = true; }
      function resume() { hoverPaused = false; }
      viewport.addEventListener("pointerenter", pause);
      viewport.addEventListener("pointerleave", resume);
      viewport.addEventListener("focusin", pause);
      viewport.addEventListener("focusout", resume);
      setInterval(function () {
        if (hoverPaused) return;
        if (viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 8) {
          viewport.scrollTo({ left: 0, behavior: "auto" });
        } else {
          viewport.scrollBy({ left: stepSize(), behavior: "smooth" });
        }
      }, 4000);
    }
  });
})();
