import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Space_Mono } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import "@/styles/finder-icons.css";
import "./globals.css";

const spaceMono = Space_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#e7e5e4",
};

// Runs before first paint: applies the saved (or OS-preferred) theme to <html>.
const THEME_INIT_SCRIPT = `(function(){try{var t=window.localStorage.getItem("ydj-theme");if(!t){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

export const metadata: Metadata = {
  title: "Moteur de recherche local pour entreprises et services à Djibouti | yellowdjibouti",
  description:
    "Yellow Djibouti, le moteur de recherche local pour Restaurants, Hôtels, Immobilier, Santé, Éducation, Services B2B et plus. Trouvez adresses, avis, notes, photos et cartes des entreprises près de chez vous et bien plus encore !",
  keywords:
    "recherche entreprises Djibouti, restaurants Djibouti, hôtels Djibouti, immobilier Djibouti, services Djibouti, annuaire entreprises, avis entreprises, yellow pages Djibouti",
  authors: [{ name: "Opentek" }],
  verification: { google: "zpaUsWgFD_vF4uijsqwvBW3-YlYt0O1BEIk-HMER97g" },
  icons: {
    icon: "/assets/logo/favicon.png",
    apple: "/assets/logo/apple-touch-icon-180x180.png",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${spaceMono.variable} ${jetbrainsMono.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <a className="skip-link" href="#contenu">
          Aller au contenu
        </a>
        <Header />
        <main className="page-main" id="contenu">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
      </body>
    </html>
  );
}
