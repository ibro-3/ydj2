import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/AuthForms";

export const metadata: Metadata = {
  title: "Connexion | yellowdjibouti",
};

export default function LoginPage() {
  return (
    <div className="container narrow-wrap">
      <div className="text-center" style={{ marginBottom: "1.4rem" }}>
        <Image src="/assets/logo/yellowdjlogo2.png" alt="Yellow Djibouti" width={140} height={45} style={{ marginInline: "auto" }} />
      </div>
      <div className="form-card">
        <h1 style={{ fontSize: "1.5rem", textAlign: "center", marginBottom: "1.3rem" }}>Connexion</h1>
        <LoginForm />
        <p className="text-center text-muted" style={{ marginTop: "1.1rem", marginBottom: 0 }}>
          Pas encore de compte ?{" "}
          <Link href="/tarif" style={{ fontWeight: 600 }}>
            Ajouter Mon Business
          </Link>
        </p>
      </div>
    </div>
  );
}
