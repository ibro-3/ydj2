// Fade-up reveal on first scroll into view (port of Reveal.tsx).
// Elements opt in with class="reveal" (optional data-delay="120" for stagger).
// Without JS they simply render visible (no .reveal-ready class).
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var els = document.querySelectorAll(".reveal");
    if (!els.length) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return; // stays visible
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach(function (el) {
      if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + "ms";
      el.classList.add("reveal-ready");
      observer.observe(el);
    });
  });
})();
