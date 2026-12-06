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
          <Image src={business.image} alt={business.name} fill sizes="(min-width: 1024px) 232px, 80vw" />
        ) : (
          <span className="biz-media-placeholder" aria-hidden="true">
            <i className="fi fi-building" />
          </span>
        )}
      </div>
      <div className="biz-card-body">
        <h3 className="biz-card-title truncate">
          <Link href={`/business/${business.slug}`}>{business.name}</Link>
        </h3>
        <div className="biz-card-meta">
          {showRating ? (
            <>
              <Stars rating={business.rating ?? 0} size="0.85rem" />
              <span>
                {formatRatingFr(business.rating ?? 0)} ({formatNumberFr(business.reviewsCount)} avis)
              </span>
            </>
          ) : null}
          <span className="biz-card-loc">
            <i className="fi fi-map-pin" aria-hidden="true" />
            <span className="truncate">{getBusinessDistrict(business)}</span>
          </span>
        </div>
        <Link href={`/business/${business.slug}`} className="btn btn-yellow btn-sm biz-card-cta">
          <i className="fi fi-eye" aria-hidden="true" /> Consulter
        </Link>
      </div>
    </article>
  );
}
