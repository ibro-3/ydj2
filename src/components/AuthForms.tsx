"use client";

import { useState, type FormEvent } from "react";
import type { Category } from "@/lib/types";
import type { Plan as PlanInfo } from "@/lib/plans";

export function LoginForm() {
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Authentication is handled by the live yellowdjibouti.com backend.
    window.location.href = "https://yellowdjibouti.com/loginpage/";
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input className="input" id="login-email" name="email" type="email" required autoComplete="email" spellCheck={false} placeholder="vous@exemple.com…" />
      </div>
      <div className="field">
        <label htmlFor="login-password">Mot de passe</label>
        <input className="input" id="login-password" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" />
      </div>
      <button type="submit" className="btn btn-yellow btn-lg btn-block">
        <i className="fi fi-user" aria-hidden="true" /> Connexion
      </button>
    </form>
  );
}

interface InscriptionFormProps {
  plan: PlanInfo;
  categories: Pick<Category, "id" | "name">[];
}

export function InscriptionForm({ plan, categories }: InscriptionFormProps) {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fd = new FormData(event.currentTarget);
    const lines = [
      `Forfait : ${plan.name} — ${plan.price} ${plan.period}`,
      `Entreprise : ${fd.get("business_name") ?? ""}`,
      `Catégorie : ${fd.get("category_id") ?? ""}`,
      `Téléphone (WhatsApp) : ${fd.get("phone") ?? ""}`,
      `Email : ${fd.get("email") ?? ""}`,
      `Site web : ${fd.get("website") ?? ""}`,
      `Adresse : ${fd.get("address") ?? ""}`,
      "",
      `Description : ${fd.get("description") ?? ""}`,
    ];
    const subject = `Inscription ${plan.name} — ${fd.get("business_name") ?? ""}`;
    window.location.href = `mailto:support@yellowdjibouti.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setSent(true);
    event.currentTarget.reset();
  }

  if (sent) {
    return (
      <div className="alert-success" role="status">
        Merci ! Votre messagerie va s&apos;ouvrir avec votre demande d&apos;inscription au forfait « {plan.name} » pré-remplie — il ne reste qu&apos;à l&apos;envoyer pour finaliser (paiement : Cash, WAFI ou Dmoney).
      </div>
    );
  }

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <div className="alert-success" style={{ background: "var(--yellow-pale)", borderColor: "#f3dfa0", color: "#6b5200" }}>
        Forfait choisi : <strong>{plan.name}</strong> — {plan.price} {plan.period}
      </div>
      <div className="field">
        <label htmlFor="ins-name">Nom de l&apos;entreprise *</label>
        <input className="input" id="ins-name" name="business_name" required autoComplete="organization" placeholder="Ex : Restaurant Le Palmier…" />
      </div>
      <div className="form-two-col">
        <div className="field">
          <label htmlFor="ins-category">Catégorie *</label>
          <select className="input" id="ins-category" name="category_id" required defaultValue="">
            <option value="" disabled>
              Choisir une catégorie
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="ins-phone">Téléphone (WhatsApp) *</label>
          <input className="input" id="ins-phone" name="phone" type="tel" required autoComplete="tel" placeholder="+253 77 00 00 00…" />
        </div>
      </div>
      <div className="form-two-col">
        <div className="field">
          <label htmlFor="ins-email">Email *</label>
          <input className="input" id="ins-email" name="email" type="email" required autoComplete="email" spellCheck={false} placeholder="contact@entreprise.dj…" />
        </div>
        <div className="field">
          <label htmlFor="ins-website">Site web</label>
          <input className="input" id="ins-website" name="website" type="url" autoComplete="url" spellCheck={false} placeholder="https://…" />
        </div>
      </div>
      <div className="field">
        <label htmlFor="ins-address">Adresse de l&apos;entreprise *</label>
        <input className="input" id="ins-address" name="address" required placeholder="Quartier, ville…" />
      </div>
      <div className="field">
        <label htmlFor="ins-description">Description de l&apos;entreprise</label>
        <textarea className="input" id="ins-description" name="description" rows={4} placeholder="Présentez votre activité, vos services…" />
      </div>
      <button type="submit" className="btn btn-bright btn-lg btn-block">
        <i className="fi fi-plus" aria-hidden="true" /> Finaliser mon inscription
      </button>
      <p className="text-muted" style={{ marginTop: "0.8rem", fontSize: "0.88rem" }}>
        Paiement accepté : Cash · WAFI · Dmoney
      </p>
    </form>
  );
}
