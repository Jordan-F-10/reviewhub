// This is a Server Component (no "use client" at the top) — it runs on the
// server before anything is sent to the browser. That makes it the right
// place to check auth and fetch data, since it can read the session cookie
// directly and never exposes a "flash of logged-out content" the way a
// client-side check would.

import { redirect } from "next/navigation";
import { createClient } from "../lib/supabase/server";
import { DbReview, toReview } from "../lib/types";
import { DashboardClient } from "./DashboardClient";

export default async function DashboardPage() {
  const supabase = await createClient();

  // Ask Supabase who's logged in, based on the request's session cookie.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // No logged-in user? Bounce them to the login page before rendering
  // anything else — this is the actual access control for this route.
  if (!user) {
    redirect("/login");
  }

  // Fetch only this owner's reviews, newest first. Row Level Security (see
  // supabase/schema.sql) would block cross-owner access even if we forgot
  // this .eq() filter, but filtering explicitly here is still good practice
  // — it also means we're not relying on the database to save us from a bug.
  const { data, error } = await supabase
    .from("reviews")
    .select("id, platform, author_name, rating, review_text, created_at, replied, reply_text")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    // Something went wrong talking to the database — show a plain message
    // instead of crashing the page.
    return (
      <main className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-sm text-ink-muted">
          Couldn&apos;t load your reviews right now. Please refresh the page.
        </p>
      </main>
    );
  }

  // Convert the raw database rows (snake_case) into our app's Review type
  // (camelCase) before handing them to the client component.
  const reviews = (data as DbReview[]).map(toReview);

  return <DashboardClient initialReviews={reviews} userEmail={user.email ?? ""} />;
}
