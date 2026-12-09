"use client";

import { useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { socialProviders, type SocialProvider } from "@/lib/supabase/env";
import { FacebookIcon } from "@/components/ui/Icons";

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" className="size-5" aria-hidden focusable={false}>
    <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
  </svg>
);

const META: Record<SocialProvider, { label: string; icon: React.ReactNode; className: string }> = {
  google: { label: "Continue with Google", icon: <GoogleIcon />, className: "bg-white text-cocoa border-2 border-sand-deep hover:border-cocoa" },
  facebook: { label: "Continue with Facebook", icon: <FacebookIcon className="size-5" />, className: "bg-[#1877F2] text-white hover:bg-[#166fe0]" },
};

/** "Continue with Google / Facebook" buttons (Supabase OAuth, PKCE). */
export function SocialSignIn() {
  const [busy, setBusy] = useState<SocialProvider | null>(null);
  const [error, setError] = useState("");
  if (socialProviders.length === 0) return null;

  async function go(provider: SocialProvider) {
    setBusy(provider);
    setError("");
    const { error } = await getSupabaseBrowser().auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback?next=/vendor` },
    });
    if (error) {
      setBusy(null);
      setError(`${META[provider].label.replace("Continue with ", "")} sign-in isn't available right now. Use email instead.`);
    }
    // On success the browser leaves for the provider's sign-in page.
  }

  return (
    <div className="space-y-2">
      {socialProviders.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => go(p)}
          disabled={busy !== null}
          className={`flex min-h-12 w-full items-center justify-center gap-3 rounded-full px-5 font-bold transition-colors disabled:opacity-60 ${META[p].className}`}
        >
          {META[p].icon}
          {busy === p ? "Opening…" : META[p].label}
        </button>
      ))}
      {error && (
        <p role="alert" className="text-sm font-semibold text-ember">
          {error}
        </p>
      )}
      <div className="flex items-center gap-3 py-2 text-sm font-semibold text-cocoa-500" aria-hidden>
        <span className="h-px flex-1 bg-cocoa/15" /> or with email <span className="h-px flex-1 bg-cocoa/15" />
      </div>
    </div>
  );
}
