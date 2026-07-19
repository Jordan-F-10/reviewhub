// This client is used in "use client" components — anything that runs in
// the user's browser (like our ReviewCard reply box). It reads the Supabase
// project URL and public "anon" key from environment variables, which we'll
// set up in .env.local (locally) and in Vercel's dashboard (in production).
//
// The anon key is safe to expose in browser code — it's a *public* key.
// Supabase's Row Level Security (RLS) policies, set up in schema.sql, are
// what actually keep one business owner from reading another's reviews.

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // the "!" tells TypeScript "trust me, this will be set" — we verify it actually is in .env.local
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
