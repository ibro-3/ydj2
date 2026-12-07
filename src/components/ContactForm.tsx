"use client";

import { useState, type FormEvent } from "react";

/**
 * Contact form: posts to the MySQL-backed API (POST /api/contact).
 * Falls back to a pre-filled mailto: when the database is not configured
 * (503) or unreachable, preserving the previous behavior.
 */
export default function ContactForm() {
  const [sent, setSent] = useState<"db" | "mailto" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      subject: String(fd.get("subject") ?? "").trim(),
      message: String(fd.get("message") ?? "").trim(),
    };
    setSubmitting(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        setSent("db");
        form.reset();
        return;
      }
      throw new Error(`contact API answered ${response.status}`);
    } catch {
      const subject = payload.subject || "Message depuis Yellow Djibouti";
      const lines = [
        `Nom : ${payload.name}`,
        `Email : ${payload.email}`,
        "",
        payload.message,
      ];
      window.location.href = `mailto:support@yellowdjibouti.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      setSent("mailto");
      form.reset();
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="alert-success" role="status">
        {sent === "db"
          ? "Merci ! Votre message a bien été envoyé à l'équipe Yellow Djibouti."
          : "Merci ! Votre messagerie va s'ouvrir avec votre message pré-rempli adressé à support@yellowdjibouti.com — il ne reste qu'à l'envoyer."}
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <h2 style={{ marginBottom: "1.2rem" }}>Envoyer un message</h2>
      <div className="form-two-col">
        <div className="field">
          <label htmlFor="contact-name">Nom *</label>
          <input className="input" id="contact-name" name="name" required autoComplete="name" />
        </div>
        <div className="field">
          <label htmlFor="contact-email">Email *</label>
          <input className="input" id="contact-email" name="email" type="email" required autoComplete="email" spellCheck={false} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="contact-subject">Sujet</label>
        <input className="input" id="contact-subject" name="subject" />
      </div>
      <div className="field">
        <label htmlFor="contact-message">Message *</label>
        <textarea className="input" id="contact-message" name="message" rows={5} required />
      </div>
      <button type="submit" className="btn btn-yellow btn-lg" disabled={submitting}>
        <i className="fi fi-send" aria-hidden="true" /> {submitting ? "Envoi…" : "Envoyer"}
      </button>
    </form>
  );
}
