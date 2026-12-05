"use client";

import { useState, type FormEvent } from "react";

/** "Laisser un avis" form (Nom / Email / Note / Avis), as on business pages. */
export default function ReviewForm({ businessName }: { businessName: string }) {
  const [rating, setRating] = useState(0);
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
    setRating(0);
  }

  if (sent) {
    return (
      <div className="alert-success" role="status">
        Merci ! Votre avis sur {businessName} a bien été enregistré.
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={onSubmit} id="laisser-avis">
      <h3 style={{ marginBottom: "1.2rem" }}>Laisser un avis</h3>
      <div className="form-two-col">
        <div className="field">
          <label htmlFor="review-name">Nom *</label>
          <input className="input" id="review-name" name="name" required autoComplete="name" placeholder="Ex : Amina Ali…" />
        </div>
        <div className="field">
          <label htmlFor="review-email">Email *</label>
          <input className="input" id="review-email" name="email" type="email" required autoComplete="email" spellCheck={false} placeholder="Ex : amina@exemple.com…" />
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
              onClick={() => setRating(value)}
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
    </form>
  );
}
