"use client";

import { useEffect, useState, type FormEvent } from "react";

interface StoredReview {
  name: string;
  rating: number;
  text: string;
  date: string;
}

/** "Laisser un avis" form (Nom / Email / Note / Avis), as on business pages.
 *  Submitted reviews persist in localStorage and are listed immediately. */
export default function ReviewForm({ businessName, slug }: { businessName: string; slug: string }) {
  const [rating, setRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<StoredReview[]>([]);
  const storageKey = `ydj-reviews-${slug}`;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) setReviews(parsed as StoredReview[]);
      }
    } catch {
      // localStorage unavailable (private mode) — reviews simply won't persist.
    }
  }, [storageKey]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating === 0) {
      setError("Veuillez choisir une note en étoiles.");
      return;
    }
    const fd = new FormData(event.currentTarget);
    const review: StoredReview = {
      name: String(fd.get("name") ?? "").trim(),
      rating,
      text: String(fd.get("review") ?? "").trim(),
      date: new Date().toISOString(),
    };
    const next = [review, ...reviews];
    setReviews(next);
    setError(null);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // See above — the review still shows for this session.
    }
    event.currentTarget.reset();
    setRating(0);
  }

  return (
    <div>
      <form className="form-card" onSubmit={onSubmit} id="laisser-avis">
        <h3 style={{ marginBottom: "1.2rem" }}>Laisser un avis</h3>
        <div className="form-two-col">
          <div className="field">
            <label htmlFor="review-name">Nom *</label>
            <input className="input" id="review-name" name="name" required autoComplete="name" placeholder="Ex : Amina Ali…" />
          </div>
          <div className="field">
            <label htmlFor="review-email">Email *</label>
            <input className="input" id="review-email" name="email" type="email" required autoComplete="email" placeholder="Ex : amina@exemple.com…" />
          </div>
        </div>
        <div className="field">
          <span id="review-rating-label" style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem", color: "var(--ink-strong)" }}>
            Note *
          </span>
          <span className="star-input" role="radiogroup" aria-labelledby="review-rating-label">
            {[5, 4, 3, 2, 1].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} étoile${value > 1 ? "s" : ""}`}
                className={value <= rating ? "is-on" : ""}
                onClick={() => {
                  setRating(value);
                  setError(null);
                }}
              >
                <i className="fi fi-star-filled" aria-hidden="true" />
              </button>
            ))}
          </span>
          {rating > 0 ? <span className="text-muted" style={{ marginInlineStart: "0.6rem" }}>{rating}/5</span> : null}
        </div>
        <div className="field">
          <label htmlFor="review-text">Avis *</label>
          <textarea className="input" id="review-text" name="review" rows={4} required placeholder="Veuillez écrire votre avis." />
        </div>
        <button type="submit" className="btn btn-blue">
          Soumettre un avis
        </button>
        {error ? (
          <p role="alert" style={{ color: "#b42318", fontSize: "0.9rem", marginTop: "0.6rem", marginBottom: 0 }}>
            {error}
          </p>
        ) : null}
      </form>

      {reviews.length > 0 ? (
        <div style={{ marginTop: "1.25rem" }}>
          <h4 style={{ marginBottom: "0.6rem" }}>Vos avis sur {businessName} ({reviews.length})</h4>
          <ul className="contact-list">
            {reviews.map((review, i) => (
              <li key={`${review.date}-${i}`}>
                <strong>{review.name}</strong>{" "}
                <span className="text-muted">
                  — {review.rating}/5 · {new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium" }).format(new Date(review.date))}
                </span>
                <br />
                {review.text}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
