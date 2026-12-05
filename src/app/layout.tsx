import type { Metadata } from "next";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "@/styles/finder-icons.css";
import "./globals.css";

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
    <html lang="fr">
      <body>
        <Header />
        <main className="page-main" id="contenu">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
