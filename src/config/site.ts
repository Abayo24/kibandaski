/**
 * Platform-wide settings for the Kibandaski marketplace. Each kibandaski
 * manages its own details in the vendor dashboard; this file is only
 * about the platform itself.
 */

const DEFAULT_WHATSAPP = "254769622996";
const DEFAULT_SITE_URL = "https://kibandaski.co.ke";

/** Digits only, e.g. 254769622996. Falls back to the default if unset, empty or implausible. */
function resolveWhatsapp(raw: string | undefined): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? digits : DEFAULT_WHATSAPP;
}

/**
 * Absolute site origin with no trailing slash. Accepts values with or
 * without a scheme ("kibandaski.co.ke" or "https://kibandaski.co.ke").
 * If NEXT_PUBLIC_SITE_URL is unset or invalid, uses Vercel's production
 * domain when available, then the default.
 */
function resolveSiteUrl(): string {
  const candidates = [process.env.NEXT_PUBLIC_SITE_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL];
  for (const raw of candidates) {
    const value = raw?.trim();
    if (!value) continue;
    try {
      const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
      return url.origin;
    } catch {
      /* try the next candidate */
    }
  }
  return DEFAULT_SITE_URL;
}

const whatsapp = resolveWhatsapp(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);

/** Platform support contact (vendors and customers who need help). */
export const support = {
  whatsapp,
  phoneDisplay: `0${whatsapp.slice(3, 6)} ${whatsapp.slice(6, 9)} ${whatsapp.slice(9)}`,
};

export const site = {
  name: "Kibandaski",
  title: "Kibandaski | Kenyan Food Near You, Ordered on WhatsApp",
  description:
    "Find kibandaskis near you anywhere in Kenya. See menus, prices and delivery fees, then order on WhatsApp.",
  shortDescription:
    "Kenya's kibandaskis in one place. Find food near you, see what it costs, and order on WhatsApp.",
  url: resolveSiteUrl(),
  locale: "en_KE",
  keywords: [
    "kibandaski near me",
    "Kenyan restaurant",
    "Kenyan food",
    "restaurant in Kenya",
    "nyama choma",
    "Kenyan lunch",
    "food delivery Kenya",
    "order food WhatsApp Kenya",
    "food near me Kenya",
    "pilau",
    "ugali",
    "chapati",
  ],
  // TODO: confirm these handles belong to Kibandaski before launch.
  social: [
    { name: "Instagram", href: "https://www.instagram.com/kibandaski" },
    { name: "TikTok", href: "https://www.tiktok.com/@kibandaski" },
    { name: "Facebook", href: "https://www.facebook.com/kibandaski" },
    { name: "X", href: "https://x.com/kibandaski" },
  ],
  nav: [
    { label: "Find food", href: "/#near-me" },
    { label: "Counties", href: "/#counties" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
} as const;
