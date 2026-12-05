import Image from "next/image";
import Link from "next/link";
import type { Business } from "@/lib/types";

/** Vertical featured-business card used in the homepage carousel. */
export default function BusinessCard({ business }: { business: Business }) {
  return (
    <article className="biz-card">
      <div className="biz-card-media">
        {business.image ? (
          <Image src={business.image} alt={business.name} fill sizes="(min-width: 1024px) 285px, 80vw" />
        ) : null}
      </div>
      <div className="biz-card-body">
        <span className="badge-cat">{business.category}</span>
        <h3 className="biz-card-title truncate">
          <Link href={`/business/${business.slug}`}>{business.name}</Link>
        </h3>
        <div className="biz-address">
          <i className="fi fi-map-pin" aria-hidden="true" />
          <span className="truncate">{business.address}</span>
        </div>
      </div>
      <div className="biz-card-footer">
        <Link href={`/business/${business.slug}`} className="btn btn-outline-yellow">
          <i className="fi fi-eye" aria-hidden="true" /> Consulter
        </Link>
      </div>
    </article>
  );
}
