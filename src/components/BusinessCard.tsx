import Image from "next/image";
import Link from "next/link";
import Stars from "./Stars";
import { getBusinessDistrict } from "@/lib/data";
import { formatNumberFr, formatRatingFr } from "@/lib/format";
import type { Business } from "@/lib/types";

/** Vertical featured-business card used in the homepage carousel. */
export default function BusinessCard({ business }: { business: Business }) {
  const showRating = business.rating !== null && business.reviewsCount >= 3;
  return (
    <article className="biz-card">
      <div className="biz-card-media">
        {business.image ? (
          <Image src={business.image} alt={business.name} fill sizes="(min-width: 1024px) 285px, 80vw" />
        ) : null}
      </div>
      <div className="biz-card-body">
        <span className="badge-cat">{business.category}</span>
        <h3 className="biz-card-title clamp-2">
          <Link href={`/business/${business.slug}`}>{business.name}</Link>
        </h3>
        {showRating ? (
          <div className="biz-card-rating">
            <Stars rating={business.rating ?? 0} size="0.85rem" />
            <span>
              {formatRatingFr(business.rating ?? 0)} ({formatNumberFr(business.reviewsCount)} avis)
            </span>
          </div>
        ) : null}
        <div className="biz-address">
          <i className="fi fi-map-pin" aria-hidden="true" />
          <span className="truncate">{getBusinessDistrict(business)}</span>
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
