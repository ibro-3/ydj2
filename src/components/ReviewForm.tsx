"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { SubmittedReview } from "@/lib/types";

interface ReviewFormProps {
  businessName: string;
  slug: string;
  /** Published reviews from MySQL, server-rendered on the business page. */
  initialReviews?: SubmittedReview[];
}

/**
 * "Laisser un avis" form (Nom / Email / Note / Avis), as on business pages.
 * Reviews are persisted by the backend (POST /api/businesses/[slug]/reviews).
 * When no database is configured the API answers 503 and the review falls
 * back to the previous localStorage persistence for this browser only.
 */
export default function ReviewForm({ businessName, slug, initialReviews }: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState<SubmittedReview[]>(initialReviews ?? []);
  const storageKey = `ydj-reviews-${slug}`;

  useEffect(() => {
    // Legacy localStorage reviews only matter when the server sent none
    // (demo mode without a database).
    if (initialReviews && initialReviews.length > 0) return;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      const stored = parsed.filter(
        (r): r is SubmittedReview =>
          typeof r === "object" && r !== null &&
          typeof (r as SubmittedReview).name === "string" &&
          typeof (r as SubmittedReview).rating === "number" &&
          typeof (r as SubmittedReview).text === "string" &&
          typeof (r as SubmittedReview).date === "string",
      );
      if (stored.length > 0) setReviews(stored);
    } catch {
      // localStorage unavailable (private mode) — reviews simply won't persist.
    }
    // Runs once on mount; initialReviews is a server-rendered prop.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  function persistLocally(next: SubmittedReview[]) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // See above — the review still shows for this session.
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (rating === 0) {
      setError("Veuillez choisir une note en étoiles.");
      return;
    }
    const form = event.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      rating,
      comment: String(fd.get("review") ?? "").trim(),
    };
    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(`/api/businesses/${encodeURIComponent(slug)}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        const body = (await response.json()) as { data: SubmittedReview };
        setReviews((prev) => [body.data, ...prev]);
        try {
          window.localStorage.removeItem(storageKey);
        } catch {
          // Non-fatal: server reviews take precedence on next load anyway.
        }
      } else if (response.status === 503) {
        // No database configured: keep the old browser-local behavior.
        const review: SubmittedReview = {
          name: payload.name,
          rating: payload.rating,
          text: payload.comment,
          date: new Date().toISOString(),
        };
        setReviews((prev) => {
          const next = [review, ...prev];
          persistLocally(next);
          return next;
        });
      } else {
        const body = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        setError(body?.error?.message ?? "L'envoi de l'avis a échoué. Réessayez plus tard.");
        return;
      }
      form.reset();
      setRating(0);
    } catch {
      // Network failure: browser-local fallback keeps the review visible.
      const review: SubmittedReview = {
        name: payload.name,
        rating: payload.rating,
        text: payload.comment,
        date: new Date().toISOString(),
      };
      setReviews((prev) => {
        const next = [review, ...prev];
        persistLocally(next);
        return next;
      });
      form.reset();
      setRating(0);
    } finally {
      setSubmitting(false);
    }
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
        <button type="submit" className="btn btn-blue" disabled={submitting}>
          {submitting ? "Envoi…" : "Soumettre un avis"}
        </button>
        {error ? (
          <p role="alert" style={{ color: "#b42318", fontSize: "0.9rem", marginTop: "0.6rem", marginBottom: 0 }}>
            {error}
          </p>
        ) : null}
      </form>

      {reviews.length > 0 ? (
        <div style={{ marginTop: "1.25rem" }}>
          <h4 style={{ marginBottom: "0.6rem" }}>Avis sur {businessName} ({reviews.length})</h4>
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
