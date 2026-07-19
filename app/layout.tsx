// Root layout — Next.js wraps every page in this component.
// This is where we set page-wide metadata like the browser tab title.
//
// Note on fonts: we're using system font stacks (defined in globals.css)
// instead of next/font/google. That's a deliberate choice for this sandbox
// (no external network access while developing here) — it also means zero
// font-loading delay for users. If you want a custom Google Font like
// Fraunces later, it's a two-line change: import it from "next/font/google"
// here and swap the --font-display variable in globals.css.

import type { Metadata } from "next";
import "./globals.css"; // our design tokens + Tailwind

// Metadata shown in the browser tab and search engine results.
export const metadata: Metadata = {
  title: "ReviewHub — All your reviews, one inbox",
  description: "See and reply to your Google and Yelp reviews from one dashboard.",
};

// Every page in the app renders inside this component, in place of {children}.
export default function RootLayout({
  children, // whatever page is currently being viewed
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
