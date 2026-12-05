import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container notfound">
      <h1>404 — Page introuvable</h1>
      <p>La page que vous cherchez n&apos;existe pas ou a été déplacée.</p>
      <Link href="/" className="btn btn-yellow btn-lg">
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}
