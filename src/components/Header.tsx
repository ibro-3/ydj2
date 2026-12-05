"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "./ThemeToggle";

const NAV = [
  { href: "/apropos", label: "A Propos", icon: "fi fi-info-circle" },
  { href: "/blog", label: "Blog", icon: "fi fi-file" },
  { href: "/contact", label: "Contact", icon: "fi fi-mail" },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState("");
  const close = () => setOpen(false);

  useEffect(() => {
    setToday(
      new Intl.DateTimeFormat("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(new Date()),
    );
  }, []);

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <div className="topbar-left">
            <a href="tel:+25377604069">
              <i className="fi fi-phone" aria-hidden="true" /> +253 77 60 40 69
            </a>
            <a href="mailto:support@yellowdjibouti.com">
              <i className="fi fi-mail" aria-hidden="true" /> support@yellowdjibouti.com
            </a>
          </div>
          <div className="topbar-right">
            {today ? (
              <span className="topbar-date">
                <i className="fi fi-calendar-alt" aria-hidden="true" /> {today}
              </span>
            ) : null}
            <a
              href="https://www.linkedin.com/company/yellowdjibouti/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Yellow Djibouti sur LinkedIn"
            >
              <i className="fi fi-linkedin" aria-hidden="true" />
            </a>
            <a
              href="https://www.facebook.com/profile.php?id=61564656153070&mibextid=ZbWKwL"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Yellow Djibouti sur Facebook"
            >
              <i className="fi fi-facebook" aria-hidden="true" />
            </a>
            <a
              href="https://x.com/yellowdjibouti"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Yellow Djibouti sur X (Twitter)"
            >
              <i className="fi fi-twitter" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="header-sweep" aria-hidden="true" />

      <div className="container header-inner">
        <Link href="/" className="brand-logo" aria-label="Yellow Djibouti — Accueil" onClick={close}>
          <Image className="brand-logo-light" src="/assets/logo/yellowdjlogo2.png" alt="Yellow Djibouti" width={116} height={37} priority />
          <Image className="brand-logo-dark" src="/assets/logo/yellowdjlogo.png" alt="" width={116} height={37} priority aria-hidden="true" />
        </Link>

        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="main-nav"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <i className={open ? "fi fi-x" : "fi fi-align-justify"} aria-hidden="true" />
        </button>

        <nav id="main-nav" className={`main-nav${open ? " is-open" : ""}`} aria-label="Navigation principale">
          <a
            className="nav-link nav-link-sep"
            href="https://wa.me/+25377604069"
            target="_blank"
            rel="noopener noreferrer"
          >
            <i className="fi fi-whatsapp" aria-hidden="true" /> WhatsApp
          </a>
          <Link className={`nav-link${pathname === "/" ? " is-active" : ""}`} href="/" onClick={close}>
            <i className="fi fi-home" aria-hidden="true" /> Accueil
          </Link>
          {NAV.map((item) => (
            <Link
              key={item.href}
              className={`nav-link${pathname === item.href || pathname.startsWith(`${item.href}/`) ? " is-active" : ""}`}
              href={item.href}
              onClick={close}
            >
              <i className={item.icon} aria-hidden="true" /> {item.label}
            </Link>
          ))}
          <Link className="nav-link nav-link-mobile-only" href="/loginpage" onClick={close}>
            <i className="fi fi-user" aria-hidden="true" /> Connexion
          </Link>
        </nav>

        <div className="header-actions">
          <Link className="btn btn-ghost btn-sm" href="/loginpage">
            <i className="fi fi-user" aria-hidden="true" /> Connexion
          </Link>
          <Link className="btn btn-yellow btn-sm" href="/tarif">
            <i className="fi fi-plus" aria-hidden="true" />
            Ajouter&nbsp;<span className="btn-label-long">Mon Business</span>
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
