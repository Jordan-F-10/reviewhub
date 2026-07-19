import { ReviewStats } from "../lib/types";
import { RatingStars } from "./RatingStars";

export function StatsOverview({ stats }: { stats: ReviewStats }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-6">
      {/* Signature visual: two dotted lines (Google blue, Yelp red) converge
          into a single solid line — a literal picture of "every platform,
          one inbox", sitting right above the numbers it explains. */}
      <svg viewBox="0 0 400 40" className="mb-4 w-full max-w-xs" aria-hidden="true">
        <path d="M0 8 Q150 8 190 20" stroke="#4285F4" strokeWidth="2" strokeDasharray="3 4" fill="none" />
        <path d="M0 32 Q150 32 190 20" stroke="#D32323" strokeWidth="2" strokeDasharray="3 4" fill="none" />
        <path d="M190 20 L400 20" stroke="var(--forest)" strokeWidth="2.5" fill="none" />
        <circle cx="190" cy="20" r="3" fill="var(--forest)" />
      </svg>

      {/* Three headline numbers, side by side on desktop and stacked on mobile (grid-cols-1 -> sm:grid-cols-3) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {/* Overall average rating, with stars for a quick visual read */}
        <div>
          <p className="text-sm text-ink-muted">Average rating</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-display text-3xl" style={{ color: "var(--ink)" }}>
              {stats.averageRating.toFixed(1)}
            </span>
            <RatingStars rating={stats.averageRating} />
          </div>
        </div>

        {/* Total review count across both platforms */}
        <div>
          <p className="text-sm text-ink-muted">Total reviews</p>
          <p className="mt-1 font-display text-3xl">{stats.totalReviews}</p>
        </div>

        {/* Unreplied count — the number that actually drives action, so it
            gets the rose "needs attention" color when it's above zero. */}
        <div>
          <p className="text-sm text-ink-muted">Needs a reply</p>
          <p
            className="mt-1 font-display text-3xl"
            style={{ color: stats.unrepliedCount > 0 ? "var(--rose)" : "var(--ink)" }}
          >
            {stats.unrepliedCount}
          </p>
        </div>
      </div>

      {/* Per-platform breakdown line, e.g. "Google 4.6 (3) · Yelp 3.3 (3)" */}
      <div className="mt-5 flex gap-6 border-t border-border pt-4 text-sm text-ink-muted">
        <span>
          Google — {stats.byPlatform.google.averageRating.toFixed(1)}★ ({stats.byPlatform.google.count})
        </span>
        <span>
          Yelp — {stats.byPlatform.yelp.averageRating.toFixed(1)}★ ({stats.byPlatform.yelp.count})
        </span>
      </div>
    </div>
  );
}
