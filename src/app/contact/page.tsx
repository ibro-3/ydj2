import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact | yellowdjibouti",
  description: "Contactez Yellow Djibouti : support@yellowdjibouti.com · (+253) 77 60 40 69",
};

export default function ContactPage() {
  return (
    <div className="container">
      <nav aria-label="Fil d'Ariane">
        <ol className="crumbs">
          <li>
            <Link href="/">Accueil</Link>
          </li>
          <li aria-current="page">Contactez-nous</li>
        </ol>
      </nav>

      <h1 style={{ fontSize: "clamp(1.8rem, 3vw, 2.4rem)" }}>Contactez-nous</h1>

      <div className="contact-cards">
        <a className="form-card contact-card" href="mailto:support@yellowdjibouti.com">
          <span className="cat-icon-circle" aria-hidden="true">
            <i className="fi fi-mail" />
          </span>
          <h2>Écrivez-nous</h2>
          <p style={{ margin: 0, color: "var(--blue)", fontWeight: 600 }}>support@yellowdjibouti.com</p>
        </a>
        <a className="form-card contact-card" href="tel:+25377604069">
          <span className="cat-icon-circle" aria-hidden="true">
            <i className="fi fi-phone" />
          </span>
          <h2>Appelez-nous à tout moment</h2>
          <p style={{ margin: 0, color: "var(--blue)", fontWeight: 600 }}>+(253) 77 60 40 69</p>
        </a>
        <div className="form-card contact-card">
          <span className="cat-icon-circle" aria-hidden="true">
            <i className="fi fi-share" />
          </span>
          <h2>Suivez-nous</h2>
          <p style={{ margin: "0 0 0.6rem", color: "var(--blue)", fontWeight: 600 }}>@yellowdjibouti</p>
          <p style={{ margin: 0, display: "flex", gap: "0.6rem", justifyContent: "center" }}>
            <a
              className="share-btn share-li"
              href="https://www.linkedin.com/company/yellowdjibouti/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <i className="fi fi-linkedin" aria-hidden="true" />
            </a>
            <a
              className="share-btn share-fb"
              href="https://www.facebook.com/profile.php?id=61564656153070&mibextid=ZbWKwL"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <i className="fi fi-facebook" aria-hidden="true" />
            </a>
            <a
              className="share-btn share-tw"
              href="https://x.com/yellowdjibouti"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
            >
              <i className="fi fi-twitter" aria-hidden="true" />
            </a>
          </p>
        </div>
      </div>

      <div className="contact-split">
        <div className="contact-split-media">
          <Image
            src="/assets/about/contact.jpeg"
            alt="Contacter Yellow Djibouti"
            fill
            sizes="(min-width: 992px) 50vw, 100vw"
          />
        </div>
        <div className="contact-split-form">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
