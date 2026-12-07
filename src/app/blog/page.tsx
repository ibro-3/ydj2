import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatDateFr } from "@/lib/format";
import { getDataset } from "@/server/data";

export const metadata: Metadata = {
  title: "Blog — Actualités & Perspectives | yellowdjibouti",
  description: "Actualités, conseils et perspectives pour les entreprises à Djibouti.",
};

export const revalidate = 3600;

export default async function BlogPage() {
  const posts = (await getDataset()).posts;

  return (
    <div className="container">
      <nav aria-label="Fil d'Ariane">
        <ol className="crumbs">
          <li>
            <Link href="/">Accueil</Link>
          </li>
          <li aria-current="page">Blog</li>
        </ol>
      </nav>

      <h1 style={{ fontSize: "clamp(1.8rem, 3vw, 2.4rem)", marginBottom: "1.8rem" }}>Actualités &amp; Perspectives</h1>

      <div className="blog-grid">
        {posts.map((post) => (
          <article className="blog-card" key={post.id}>
            <Link href={`/blog/${post.slug}`} className="blog-card-img" aria-label={post.title}>
              {post.image ? (
                <Image src={post.image} alt={post.title} fill sizes="(min-width: 1024px) 33vw, 100vw" />
              ) : null}
            </Link>
            <div className="blog-card-body">
              <Link href={`/blog/${post.slug}`} className="blog-cat">
                {post.category}
              </Link>
              <h2 className="blog-card-title">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h2>
              <div className="blog-meta">
                <i className="fi fi-user" aria-hidden="true" />
                <span>{post.author}</span>
                <span aria-hidden="true">·</span>
                <i className="fi fi-calendar-alt" aria-hidden="true" />
                <span>{formatDateFr(post.dateISO || post.date)}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
