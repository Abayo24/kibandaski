/**
 * Supabase settings. Both values are public by design (the anon key only
 * grants what Row Level Security allows). When either is missing the site
 * runs in demo mode with the built-in demo kibandaskis.
 */
function readUrl(raw: string | undefined): string | null {
  const v = raw?.trim();
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    return u.origin;
  } catch {
    return null;
  }
}

const url = readUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || null;

export const supabaseConfig = url && anonKey ? { url, anonKey } : null;
export const isSupabaseConfigured = supabaseConfig !== null;
export const STORAGE_BUCKET = "menu-images";

/**
 * Social sign-in providers to show on the vendor login page, e.g. "google,facebook".
 * Each must also be switched on in Supabase (Authentication → Providers).
 */
const SUPPORTED = ["google", "facebook"] as const;
export type SocialProvider = (typeof SUPPORTED)[number];
export const socialProviders: SocialProvider[] = (process.env.NEXT_PUBLIC_AUTH_PROVIDERS ?? "google")
  .split(",")
  .map((p) => p.trim().toLowerCase())
  .filter((p): p is SocialProvider => (SUPPORTED as readonly string[]).includes(p));
