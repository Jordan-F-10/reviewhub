"use client"; // holds filter state and handles the reply button, so it runs in the browser

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";
import { computeStats } from "../lib/mock-data";
import { Platform, Review } from "../lib/types";
import { StatsOverview } from "../components/StatsOverview";
import { ReviewCard } from "../components/ReviewCard";

type PlatformFilter = Platform | "all";

export function DashboardClient({
  initialReviews, // reviews fetched on the server before this component ever renders, so there's no loading flicker
  userEmail, // shown in the header so it's obvious which account is logged in
}: {
  initialReviews: Review[];
  userEmail: string;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>("all");
  const [unrepliedOnly, setUnrepliedOnly] = useState(false);

  const visibleReviews = useMemo(() => {
    return reviews.filter((r) => {
      const matchesPlatform = platformFilter === "all" || r.platform === platformFilter;
      const matchesReplyState = !unrepliedOnly || !r.replied;
      return matchesPlatform && matchesReplyState;
    });
  }, [reviews, platformFilter, unrepliedOnly]);

  const stats = useMemo(() => computeStats(reviews), [reviews]);

  // Called by a ReviewCard when the owner sends a reply. Unlike the mock-data
  // version, this now writes to Supabase first, then updates local state —
  // so a page refresh will show the reply too, not just this browser tab.
  async function handleReply(reviewId: string, replyText: string) {
    // Optimistically update the UI immediately, so the reply feels instant...
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, replied: true, replyText } : r))
    );

    // ...then actually save it. Supabase's Row Level Security (see
    // schema.sql) guarantees this can only ever update a review that
    // belongs to the currently logged-in user, even though we're not
    // filtering by owner_id here ourselves.
    const { error } = await supabase
      .from("reviews")
      .update({ replied: true, reply_text: replyText })
      .eq("id", reviewId);

    if (error) {
      // If the save failed, roll back the optimistic update and let the
      // owner know, instead of silently showing a reply that isn't actually saved.
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, replied: false, replyText: null } : r))
      );
      alert("Couldn't save your reply — please try again.");
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl" style={{ color: "var(--forest)" }}>
            ReviewHub
          </h1>
          <p className="mt-1 text-sm text-ink-muted">Every Google and Yelp review, in one inbox.</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-ink-muted">{userEmail}</p>
          <button onClick={handleLogout} className="text-xs underline text-ink-muted">
            Log out
          </button>
        </div>
      </div>

      <StatsOverview stats={stats} />

      <div className="mt-8 mb-4 flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-border bg-surface p-1">
          {(["all", "google", "yelp"] as PlatformFilter[]).map((option) => (
            <button
              key={option}
              onClick={() => setPlatformFilter(option)}
              className="rounded-full px-3 py-1 text-sm capitalize transition-colors"
              style={{
                backgroundColor: platformFilter === option ? "var(--forest)" : "transparent",
                color: platformFilter === option ? "white" : "var(--ink-muted)",
              }}
            >
              {option}
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={unrepliedOnly}
            onChange={(e) => setUnrepliedOnly(e.target.checked)}
          />
          Needs a reply only
        </label>
      </div>

      <div className="flex flex-col gap-4">
        {visibleReviews.length === 0 ? (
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
