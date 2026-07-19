// Next.js runs this on every request, before it reaches a page. Its only
// job here is to refresh the Supabase session cookie if it's close to
// expiring — without this, users would get logged out unexpectedly even
// while actively using the app.

import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request }); // the response we'll eventually return, starts as a pass-through

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          // Write the refreshed cookies onto both the incoming request
          // (so the rest of this request sees them) and the outgoing response
          // (so the browser saves them).
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // This call is what actually triggers the refresh-if-needed check.
  await supabase.auth.getUser();

  return response;
}

// Only run this middleware on normal page requests — skip it for static
// assets (images, fonts, etc.) and Next.js internals, since they don't need
// auth checks and skipping them keeps the site fast.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
