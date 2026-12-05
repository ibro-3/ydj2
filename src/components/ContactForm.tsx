"use client";

import { useState, type FormEvent } from "react";

export default function ContactForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
    event.currentTarget.reset();
  }

  if (sent) {
    return (
      <div className="alert-success" role="status">
        Merci ! Votre message a bien été envoyé. Nous vous répondrons très prochainement.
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
      <button type="submit" className="btn btn-yellow btn-lg">
        <i className="fi fi-send" aria-hidden="true" /> Envoyer
      </button>
    </form>
  );
}
