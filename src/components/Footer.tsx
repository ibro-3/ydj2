import Image from "next/image";
import Link from "next/link";
import { countByCategoryId, getActiveCategories, getCategorySlug } from "@/lib/data";

export default function Footer() {
  const footerCategories = [...getActiveCategories()]
    .sort((a, b) => countByCategoryId(b.id) - countByCategoryId(a.id))
    .slice(0, 10);
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <Link href="/" aria-label="Yellow Djibouti">
              <Image src="/assets/logo/yellowdjlogo.png" alt="Yellow Djibouti" width={100} height={32} />
            </Link>
          </div>
          <div className="footer-mail">
            <a href="mailto:support@yellowdjibouti.com">
              <i className="fi fi-mail" aria-hidden="true" />
              support@yellowdjibouti.com
            </a>
          </div>
          <div className="footer-phone">
            <a href="tel:+25377604069">
              <i className="fi fi-device-mobile" aria-hidden="true" />
              (+253) 77 604069
            </a>
          </div>
        </div>

        <nav className="footer-categories" aria-label="Catégories populaires">
          <span className="footer-categories-title">Catégories populaires :</span>
          {footerCategories.map((category) => (
            <Link key={category.id} href={`/categorie/${getCategorySlug(category.name)}`}>
              {category.name}
            </Link>
          ))}
          <Link href="/annuaire">Tout l&apos;annuaire</Link>
        </nav>

        <div className="footer-bottom">
          <div className="footer-bottom-row">
            <p>
              <span>© Tous les droits réservés.</span>{" "}
              <Link className="owner" href="/business/opentek-sarl">
                Opentek Sarl
              </Link>
            </p>
            <div className="social-row">
              <a
                className="social-btn"
                href="https://www.linkedin.com/company/yellowdjibouti/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Suivez-nous sur LinkedIn"
              >
                <i className="fi fi-linkedin" aria-hidden="true" />
              </a>
              <a
                className="social-btn"
                href="https://www.facebook.com/profile.php?id=61564656153070&mibextid=ZbWKwL"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Suivez-nous sur Facebook"
              >
                <i className="fi fi-facebook" aria-hidden="true" />
              </a>
              <a
                className="social-btn"
                href="https://x.com/yellowdjibouti"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Suivez-nous sur X (Twitter)"
              >
                <i className="fi fi-twitter" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
