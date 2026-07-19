// Renders a row of 5 stars, filling in `rating` of them in amber.
// Kept as its own tiny component because we use star ratings in at least
// three places (review cards, stats bar, filters) — one source of truth
// means the star icon only has to be tweaked in one file.

export function RatingStars({ rating }: { rating: number }) {
  // Build an array [0, 1, 2, 3, 4] just so we can .map over it 5 times —
  // the values themselves don't matter, only the length.
  const stars = Array.from({ length: 5 });

  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {stars.map((_, index) => {
        // Star at position `index` (0-based) should be filled if the
        // rating covers it, e.g. rating=3 fills indexes 0, 1, 2.
        const filled = index < Math.round(rating);
        return (
          <svg
            key={index} // React needs a stable key for list items; index is fine here since the list never reorders
            viewBox="0 0 20 20"
            width="14"
            height="14"
            // Filled stars use our amber token; empty stars use a light border color.
            fill={filled ? "var(--amber)" : "var(--border)"}
          >
            <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.2 1 5.9L10 14.9l-5.2 2.9 1-5.9L1.5 7.7l5.9-.8L10 1.5z" />
          </svg>
        );
      })}
    </div>
  );
}
