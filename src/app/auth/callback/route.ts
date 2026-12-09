import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createSupabaseServer } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

/**
 * Landing point for links in Supabase emails (confirm sign-up, reset password).
 * Supports both the PKCE `code` flow and `token_hash` templates.
 */
export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  if (!isSupabaseConfigured) return NextResponse.redirect(new URL("/", url.origin));
  const next = url.searchParams.get("next") ?? "/vendor";
  // Only allow same-site relative redirects.
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/vendor";
  const sb = await createSupabaseServer();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  const { error } = code
    ? await sb.auth.exchangeCodeForSession(code)
    : tokenHash && type
      ? await sb.auth.verifyOtp({ token_hash: tokenHash, type })
      : { error: new Error("missing code") };

  return NextResponse.redirect(new URL(error ? "/vendor/login?error=link" : safeNext, url.origin));
}
