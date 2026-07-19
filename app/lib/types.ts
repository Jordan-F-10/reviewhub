// This file defines the "shape" of our data using TypeScript types.
// Nothing here runs — it's just rules the rest of the app has to follow,
// which is what lets your editor warn you the moment you misspell a field.

// The two review platforms we support right now. Using a "union of strings"
// like this (instead of a plain `string`) means TypeScript will error if you
// ever accidentally type "yelp!" or "Google" somewhere — only these exact
// values are allowed.
export type Platform = "google" | "yelp";

// A single customer review pulled in from Google or Yelp.
export type Review = {
  id: string; // unique id, e.g. "google-1" — used as the React "key" and for lookups
  platform: Platform; // which platform this review came from
  authorName: string; // the reviewer's display name
  rating: number; // 1-5 stars
  text: string; // the review body text
  createdAt: string; // ISO date string, e.g. "2026-07-10" — kept as a string so it's easy to store/send over JSON
  replied: boolean; // has the business owner replied to this review yet?
  replyText: string | null; // the owner's reply, if any (null = no reply yet)
};

// Aggregate stats we show at the top of the dashboard.
// We calculate this from the Review[] list rather than storing it separately,
// so it's always in sync with the actual reviews (see lib/mock-data.ts).
// The exact shape of a row as it comes back from Supabase (snake_case,
// matching the SQL column names in supabase/schema.sql). We convert this
// into our app-friendly `Review` type (camelCase) with `toReview()` below —
// keeping the two separate means a database column rename only touches one
// function instead of every component in the app.
export type DbReview = {
  id: string;
  platform: Platform;
  author_name: string;
  rating: number;
  review_text: string;
  created_at: string;
  replied: boolean;
  reply_text: string | null;
};

// Converts one database row into the `Review` shape the rest of the app uses.
export function toReview(row: DbReview): Review {
  return {
    id: row.id,
    platform: row.platform,
    authorName: row.author_name,
    rating: row.rating,
    text: row.review_text,
    createdAt: row.created_at.slice(0, 10), // trim the full timestamp down to just "YYYY-MM-DD" for display
    replied: row.replied,
    replyText: row.reply_text,
  };
}

export type ReviewStats = {
  averageRating: number; // average across all reviews, rounded to 1 decimal
  totalReviews: number; // count of all reviews
  unrepliedCount: number; // how many still need a response — the number business owners care about most
  byPlatform: Record<Platform, { count: number; averageRating: number }>; // per-platform breakdown
};
