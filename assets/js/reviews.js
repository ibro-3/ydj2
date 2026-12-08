// "Laisser un avis" (port of ReviewForm.tsx). With no backend, reviews
// persist in this browser only: localStorage["ydj-reviews-<slug>"] (the
// React fallback behavior). Names/text are inserted via textContent.
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("laisser-avis");
    if (!form) return;
    var slug = form.dataset.slug;
    var businessName = form.dataset.businessName;
    var storageKey = "ydj-reviews-" + slug;
    var listWrap = document.getElementById("reviews-list");
    var errorEl = document.getElementById("review-error");
    var ratingValueEl = document.getElementById("review-rating-value");
    var starButtons = Array.prototype.slice.call(form.querySelectorAll("[data-star]"));
    var rating = 0;
    var reviews = loadStored();

    function loadStored() {
      try {
        var raw = window.localStorage.getItem(storageKey);
        if (!raw) return [];
        var parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(function (r) {
          return (
            typeof r === "object" && r !== null &&
            typeof r.name === "string" &&
            typeof r.rating === "number" &&
            typeof r.text === "string" &&
            typeof r.date === "string"
          );
        });
      } catch (e) {
        return []; // localStorage unavailable (private mode)
      }
    }
    function persist(next) {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch (e) {
        /* review still shows for this session */
      }
    }
    function setRating(value) {
      rating = value;
      starButtons.forEach(function (btn) {
        var v = Number(btn.dataset.star);
        btn.classList.toggle("is-on", v <= rating);
        btn.setAttribute("aria-checked", String(v === rating));
      });
      if (ratingValueEl) {
        ratingValueEl.textContent = rating > 0 ? rating + "/5" : "";
        ratingValueEl.hidden = rating === 0;
      }
      if (rating > 0 && errorEl) errorEl.hidden = true;
    }
    function renderReviews() {
      if (!listWrap) return;
      listWrap.textContent = "";
      if (reviews.length === 0) return;
      var wrapper = document.createElement("div");
      wrapper.style.marginTop = "1.25rem";
      var heading = document.createElement("h4");
      heading.style.marginBottom = "0.6rem";
      heading.textContent = "Avis sur " + businessName + " (" + reviews.length + ")";
      var ul = document.createElement("ul");
      ul.className = "contact-list";
      reviews.forEach(function (review) {
        var li = document.createElement("li");
        var strong = document.createElement("strong");
        strong.textContent = review.name;
        var meta = document.createElement("span");
        meta.className = "text-muted";
        var dateText = "";
        try {
          dateText = new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(review.date));
        } catch (e) {
          dateText = "";
        }
        meta.textContent = " — " + review.rating + "/5 · " + dateText;
        li.appendChild(strong);
        li.appendChild(document.createTextNode(" "));
        li.appendChild(meta);
        li.appendChild(document.createElement("br"));
        li.appendChild(document.createTextNode(review.text));
        ul.appendChild(li);
      });
      wrapper.appendChild(heading);
      wrapper.appendChild(ul);
      listWrap.appendChild(wrapper);
    }

    starButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setRating(Number(btn.dataset.star));
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (rating === 0) {
        if (errorEl) {
          errorEl.textContent = "Veuillez choisir une note en étoiles.";
          errorEl.hidden = false;
        }
        return;
      }
      var fd = new FormData(form);
      var review = {
        name: String(fd.get("name") || "").trim(),
        rating: rating,
        text: String(fd.get("review") || "").trim(),
        date: new Date().toISOString(),
      };
      reviews = [review].concat(reviews);
      persist(reviews);
      renderReviews();
      try {
        var toast = document.getElementById("reviewToast");
        if (toast && window.bootstrap) window.bootstrap.Toast.getOrCreateInstance(toast).show();
      } catch (e) {
        /* toast is decorative feedback; the review itself is already shown */
      }
      form.reset();
      setRating(0);
    });

    renderReviews();
  });
})();
