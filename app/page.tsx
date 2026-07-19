"use client"; // this page holds state (reviews, filters) and handles clicks, so it runs in the browser

import { useMemo, useState } from "react";
import { mockReviews, computeStats } from "./lib/mock-data";
import { Platform, Review } from "./lib/types";
import { StatsOverview } from "./components/StatsOverview";
import { ReviewCard } from "./components/ReviewCard";

// Filter options for the platform dropdown/buttons.
// "all" isn't a real Platform value, so we type this separately.
type PlatformFilter = Platform | "all";

export default function DashboardPage() {
  // The full list of reviews. Starts as our mock data; later this will be
  // loaded from Supabase instead. Kept in state (not a plain const) because
  // replying to a review needs to update it.
  const [reviews, setReviews] = useState<Review[]>(mockReviews);

  // Which platform the owner has filtered to ("all", "google", or "yelp").
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");

  // Whether to show only reviews that still need a reply.
  const [unrepliedOnly, setUnrepliedOnly] = useState(false);

  // Recompute the *visible* list whenever reviews or the filters change.
  // useMemo avoids redoing this filtering on every unrelated re-render.
  const visibleReviews = useMemo(() => {
    return reviews.filter((r) => {
      const matchesPlatform = platformFilter === "all" || r.platform === platformFilter;
      const matchesReplyState = !unrepliedOnly || !r.replied;
      return matchesPlatform && matchesReplyState; // review must pass both filters to show
    });
  }, [reviews, platformFilter, unrepliedOnly]);

  // Stats always reflect ALL reviews, not just the filtered view — an owner
  // filtering down to "Yelp only" shouldn't see their overall rating change.
  const stats = useMemo(() => computeStats(reviews), [reviews]);

  // Called by a ReviewCard when the owner sends a reply.
  function handleReply(reviewId: string, replyText: string) {
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, replied: true, replyText } // update just the matching review...
          : r // ...leave every other review untouched
      )
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-display text-2xl" style={{ color: "var(--forest)" }}>
          ReviewHub
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Every Google and Yelp review, in one inbox.
        </p>
      </div>

      <StatsOverview stats={stats} />

      {/* Filter controls */}
      <div className="mt-8 mb-4 flex flex-wrap items-center gap-3">
        {/* Platform filter buttons: All / Google / Yelp */}
        <div className="flex rounded-full border border-border bg-surface p-1">
          {(["all", "google", "yelp"] as PlatformFilter[]).map((option) => (
            <button
              key={option}
              onClick={() => setPlatformFilter(option)}
              className="rounded-full px-3 py-1 text-sm capitalize transition-colors"
              style={{
                // Highlight whichever filter is currently active
                backgroundColor: platformFilter === option ? "var(--forest)" : "transparent",
                color: platformFilter === option ? "white" : "var(--ink-muted)",
              }}
            >
              {option}
            </button>
          ))}
        </div>

        {/* "Needs reply only" toggle */}
        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={unrepliedOnly}
            onChange={(e) => setUnrepliedOnly(e.target.checked)} // flip the filter on/off
          />
          Needs a reply only
        </label>
      </div>

      {/* The review list itself */}
      <div className="flex flex-col gap-4">
        {visibleReviews.length === 0 ? (
          // Empty state: explain what's happening and how to get back, per our copy guidelines —
          // never leave a blank screen with no explanation.
          <p className="rounded-2xl border border-border bg-surface p-6 text-center text-sm text-ink-muted">
            No reviews match these filters. Try clearing them above.
          </p>
        ) : (
          visibleReviews.map((review) => (
            <ReviewCard key={review.id} review={review} onReply={handleReply} />
          ))
        )}
      </div>
    </main>
  );
}
