import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InscriptionForm } from "@/components/AuthForms";
import { getDataset } from "@/server/data";
import { PLANS, getPlanById } from "@/lib/plans";

export const dynamicParams = false;

interface PageProps {
  params: Promise<{ plan: string }>;
}

export function generateStaticParams() {
  return PLANS.map((p) => ({ plan: String(p.id) }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const plan = getPlanById(Number((await params).plan));
  if (!plan) return {};
  return { title: `Inscription — Forfait ${plan.name} | yellowdjibouti` };
}

export default async function InscriptionPage({ params }: PageProps) {
  const plan = getPlanById(Number((await params).plan));
  if (!plan) notFound();

  const categories = (await getDataset()).categories.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="container narrow-wrap" style={{ maxWidth: 760 }}>
      <nav aria-label="Fil d'Ariane">
        <ol className="crumbs" style={{ marginTop: 0 }}>
          <li>
            <Link href="/tarif">Tarifs</Link>
          </li>
          <li aria-current="page">Inscription — {plan.name}</li>
        </ol>
      </nav>
      <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.1rem)", marginBottom: "1.3rem" }}>
        Inscrivez votre entreprise
      </h1>
      <InscriptionForm plan={plan} categories={categories} />
    </div>
  );
}
