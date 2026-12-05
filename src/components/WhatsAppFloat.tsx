"use client";

import { usePathname } from "next/navigation";

/**
 * Floating WhatsApp button (the site's primary contact channel).
 * Hidden on business pages, which have their own sticky action bar.
 */
export default function WhatsAppFloat() {
  const pathname = usePathname();
  if (pathname?.startsWith("/business/")) return null;

  return (
    <a
      className="whatsapp-float"
      href="https://wa.me/+25377604069"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter Yellow Djibouti sur WhatsApp"
      title="WhatsApp"
    >
      <i className="fi fi-whatsapp" aria-hidden="true" />
    </a>
  );
}
