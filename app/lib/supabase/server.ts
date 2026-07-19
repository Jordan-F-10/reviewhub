// This client is used on the SERVER — in Server Components, Server Actions,
// and middleware.ts. Unlike the browser client, this one needs to read and
// write cookies directly, because that's how it knows which user is logged
// in on each incoming request (there's no browser localStorage on the server).

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies(); // Next.js gives us the request's cookies here

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        // Supabase calls this to read the current session cookie
        getAll() {
          return cookieStore.getAll();
        },
        // Supabase calls this to refresh/update the session cookie after login, logout, or token refresh
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // This can be safely ignored if you have middleware refreshing
            // sessions (see middleware.ts) — it only throws when called from
            // a Server Component, which can't set cookies directly.
          }
        },
      },
    }
  );
}
