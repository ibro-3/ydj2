import { formatRatingFr } from "@/lib/format";

interface StarsProps {
  /** Average rating on a 0–5 scale. */
  rating: number;
  size?: string;
}

/** Five-star display (purely presentational). */
export default function Stars({ rating, size }: StarsProps) {
  const full = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <span className="stars" role="img" aria-label={`Note ${formatRatingFr(rating)} sur 5`} style={size ? { fontSize: size } : undefined}>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={i < full ? "fi fi-star-filled" : "fi fi-star"} aria-hidden="true" />
      ))}
    </span>
  );
}
