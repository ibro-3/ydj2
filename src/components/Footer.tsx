import Image from "next/image";
import Link from "next/link";

export default function Footer() {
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
      </div>
    </footer>
  );
}
