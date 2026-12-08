// Business gallery lightbox: Bootstrap modal populated from the clicked
// trigger (main photo or thumbnail) via show.bs.modal relatedTarget.
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var modal = document.getElementById("bizGalleryModal");
    if (!modal) return;
    var img = document.getElementById("bizGalleryImg");
    var title = document.getElementById("bizGalleryModalLabel");
    modal.addEventListener("show.bs.modal", function (event) {
      var btn = event.relatedTarget;
      if (!btn || !img) return;
      if (btn.dataset.img) img.src = btn.dataset.img;
      img.alt = btn.dataset.alt || "";
      if (title && btn.dataset.alt) title.textContent = btn.dataset.alt;
    });
  });
})();
