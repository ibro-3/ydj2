import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDateFr } from "@/lib/format";
import { getDataset, getPostBySlug } from "@/server/data";

export const dynamicParams = false;
export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { posts } = await getDataset();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug);
  if (!post) return {};
  return { title: `${post.title} | yellowdjibouti` };
}

export default async function BlogPostPage({ params }: PageProps) {
  const post = await getPostBySlug((await params).slug);
  if (!post) notFound();

  return (
    <div className="container">
      <nav aria-label="Fil d'Ariane">
        <ol className="crumbs">
          <li>
            <Link href="/blog">Blog</Link>
          </li>
          <li>
            <Link href="/">Accueil</Link>
          </li>
        </ol>
      </nav>

      <article className="article-body">
        <h1 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)" }}>{post.title}</h1>

        {post.image ? (
          <div className="article-hero-img">
            <Image src={post.image} alt={post.title} fill sizes="(min-width: 1024px) 860px, 100vw" priority />
          </div>
        ) : null}

        <div className="article-meta">
          <Link href="/blog" className="blog-cat">
            {post.category}
          </Link>
          <span className="blog-meta">
            <i className="fi fi-calendar-alt" aria-hidden="true" /> {formatDateFr(post.dateISO || post.date)}
          </span>
          <span className="blog-meta">
            <i className="fi fi-user" aria-hidden="true" /> {post.author}
          </span>
        </div>

        <div dangerouslySetInnerHTML={{ __html: post.contentHtml }} />

        <p style={{ marginTop: "2rem" }}>
          <Link href="/blog" className="btn btn-outline-blue">
            <i className="fi fi-arrow-left" aria-hidden="true" /> Retour au blog
          </Link>
        </p>
      </article>
    </div>
  );
}
