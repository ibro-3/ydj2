"use client";

import { useState, type FormEvent } from "react";
import type { Category } from "@/lib/types";
import type { Plan as PlanInfo } from "@/lib/plans";

export function LoginForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSent(true);
  }

  if (sent) {
    return (
      <div className="alert-success" role="status">
        Formulaire de démonstration : la connexion reste gérée par le backend actuel de yellowdjibouti.com.
      </div>
    );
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
    setSent(true);
    event.currentTarget.reset();
  }

  if (sent) {
    return (
      <div className="alert-success" role="status">
        Merci ! Votre demande d&apos;inscription au forfait « {plan.name} » a bien été reçue. Notre équipe vous contactera
        pour finaliser l&apos;inscription et le paiement (Cash, WAFI ou Dmoney).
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
