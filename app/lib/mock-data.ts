// This file is our stand-in for real data.
// Later, this same shape of data will come from the Google Places API and
// the Yelp Fusion API instead — the rest of the app won't need to change,
// because it only ever talks to the `Review` type, not to this file directly.

import { Review, ReviewStats } from "./types";

// A hand-written list of fake reviews, styled like what a small salon
// might actually receive. Mixing star ratings and reply status on purpose
// so the dashboard has something interesting to filter/sort.
export const mockReviews: Review[] = [
  {
    id: "google-1",
    platform: "google",
    authorName: "Maria Chen",
    rating: 5,
    text: "Best haircut I've had in years. The stylist actually listened to what I wanted instead of doing their own thing.",
    createdAt: "2026-07-14",
    replied: true,
    replyText: "Thank you so much Maria! We're so glad you loved it — see you next time!",
  },
  {
    id: "google-2",
    platform: "google",
    authorName: "Devon Marsh",
    rating: 2,
    text: "Waited 40 minutes past my appointment time with no explanation. Result was fine but the wait was frustrating.",
    createdAt: "2026-07-12",
    replied: false,
    replyText: null,
  },
  {
    id: "google-3",
    platform: "google",
    authorName: "Aisha Bello",
    rating: 5,
    text: "Clean space, friendly staff, fair prices. My new go-to spot.",
    createdAt: "2026-07-09",
    replied: false,
    replyText: null,
  },
  {
    id: "yelp-1",
    platform: "yelp",
    authorName: "Tom R.",
    rating: 4,
    text: "Solid service overall. Parking is a bit tricky but that's not really their fault.",
    createdAt: "2026-07-11",
    replied: true,
    replyText: "Thanks Tom! Street parking on the side street is usually easier if that helps next time.",
  },
  {
    id: "yelp-2",
    platform: "yelp",
    authorName: "Priya K.",
    rating: 1,
    text: "Booked online, showed up, and they had no record of my appointment. Very disorganized.",
    createdAt: "2026-07-08",
    replied: false,
    replyText: null,
  },
  {
    id: "yelp-3",
    platform: "yelp",
    authorName: "Sam O.",
    rating: 5,
    text: "Been coming here for a year. Consistently great, never had a bad visit.",
    createdAt: "2026-07-05",
    replied: false,
    replyText: null,
  },
];

// Takes any list of reviews and computes the summary numbers the dashboard
// needs. Pulling this into its own function (instead of writing the math
// inline in a component) means we can reuse it and unit-test it later.
export function computeStats(reviews: Review[]): ReviewStats {
  const totalReviews = reviews.length; // how many reviews we have in total

  // Sum every rating, then divide by count to get the average.
  // Guard against dividing by zero if `reviews` is ever empty.
  const averageRating =
    totalReviews === 0
      ? 0
      : Math.round(
          (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews) * 10
        ) / 10; // *10 then /10 rounds to 1 decimal place, e.g. 4.33 -> 4.3

  // Count how many reviews still don't have a reply — the "needs attention" number.
  const unrepliedCount = reviews.filter((r) => !r.replied).length;

  // Break the same numbers down per platform (google vs yelp) so the
  // dashboard can show "Google: 4.5 (12)" style summaries.
  const platforms = ["google", "yelp"] as const;
  const byPlatform = Object.fromEntries(
    platforms.map((platform) => {
      const platformReviews = reviews.filter((r) => r.platform === platform); // only this platform's reviews
      const count = platformReviews.length;
      const avg =
        count === 0
          ? 0
          : Math.round(
              (platformReviews.reduce((sum, r) => sum + r.rating, 0) / count) * 10
            ) / 10;
      return [platform, { count, averageRating: avg }];
    })
  ) as ReviewStats["byPlatform"]; // TypeScript can't infer the exact shape from Object.fromEntries, so we assert it here

  return { averageRating, totalReviews, unrepliedCount, byPlatform };
}
