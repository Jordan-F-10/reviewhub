"use client"; // this page has form state and click handlers, so it runs in the browser

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../lib/supabase/client";

export default function LoginPage() {
  const router = useRouter(); // lets us navigate to /dashboard after a successful login
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin"); // which form we're showing
  const [error, setError] = useState<string | null>(null); // holds a message if something goes wrong
  const [loading, setLoading] = useState(false); // disables the button while a request is in flight

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); // stop the browser's default full-page form submit
    setError(null);
    setLoading(true);

    // Call the right Supabase Auth method depending on which mode we're in.
    const { error } =
      mode === "signin"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });

    setLoading(false);

    if (error) {
      setError(error.message); // show Supabase's error message directly (e.g. "Invalid login credentials")
      return;
    }

    // Success — send them to the dashboard. `refresh()` makes sure the
    // server re-checks the session cookie instead of showing stale state.
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <h1 className="font-display text-2xl" style={{ color: "var(--forest)" }}>
        ReviewHub
      </h1>
      <p className="mt-1 mb-6 text-sm text-ink-muted">
        {mode === "signin" ? "Log in to your dashboard." : "Create your business account."}
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <input
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-forest"
        />
        <input
          type="password"
          required
          minLength={6} // Supabase's default minimum password length
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="rounded-xl border border-border bg-surface p-3 text-sm outline-none focus:border-forest"
        />

        {/* Only show an error box if there's actually an error to show */}
        {error && (
          <p className="rounded-xl bg-rose-soft p-2 text-sm" style={{ color: "var(--rose)" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading} // prevent double-submits while the request is in flight
          className="mt-1 rounded-full py-2.5 text-sm font-medium text-white disabled:opacity-60"
          style={{ backgroundColor: "var(--forest)" }}
        >
          {loading ? "Please wait..." : mode === "signin" ? "Log in" : "Sign up"}
        </button>
      </form>

      {/* Toggle between sign-in and sign-up without navigating to a different page */}
      <button
        onClick={() => {
          setMode(mode === "signin" ? "signup" : "signin");
          setError(null); // clear any leftover error from the previous mode
        }}
        className="mt-4 text-sm text-ink-muted underline"
      >
        {mode === "signin" ? "Need an account? Sign up" : "Already have an account? Log in"}
      </button>
    </main>
  );
}
