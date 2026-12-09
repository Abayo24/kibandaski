import { z } from "zod";
import { counties, inKenya } from "@/data/counties";
import { supabaseConfig, STORAGE_BUCKET } from "@/lib/supabase/env";
import { sanitizeText } from "@/lib/ordering/validation";
import { toInternational } from "@/lib/ordering/whatsapp";

/** Validation for everything a vendor can submit. Shared by server actions. */

const text = (max: number, min = 0) =>
  z
    .string()
    .transform((v) => sanitizeText(v, max))
    .pipe(z.string().min(min, min > 0 ? `Must be at least ${min} characters` : undefined));

const longText = (max: number) => z.string().transform((v) => sanitizeText(v, max, { multiline: true }));

/** Only images from our own storage bucket (keeps pages fast and safe). */
const ownImage = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || (supabaseConfig !== null && v.startsWith(`${supabaseConfig.url}/storage/v1/object/public/${STORAGE_BUCKET}/`)),
    "Upload the photo using the button",
  );

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());
const intIn = (min: number, max: number, label: string) =>
  z.coerce.number({ message: `${label} must be a number` }).int(`${label} must be a whole number`).min(min, `${label} is too small`).max(max, `${label} is too big`);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use a time like 07:30");

export const VendorSchema = z
  .object({
    name: text(80, 2),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/, "Use 3–50 lowercase letters, numbers and dashes"),
    tagline: text(140),
    description: longText(600),
    whatsapp: z
      .string()
      .transform((v, ctx) => {
        const intl = toInternational(v);
        if (!intl) ctx.addIssue({ code: "custom", message: "Enter a Kenyan mobile number, e.g. 0712 345 678" });
        return intl ?? "";
      }),
    county: z.string().refine((v) => counties.some((c) => c.name === v), "Choose your county"),
    town: text(80, 2),
    address: text(160),
    lat: z.coerce.number({ message: "Set your location" }),
    lng: z.coerce.number({ message: "Set your location" }),
    cover_image: ownImage,
    hours: z.array(z.object({ open: time, close: time, closed: z.boolean() })).length(7),
    offers_pickup: checkbox,
    offers_delivery: checkbox,
    delivery_radius_km: z.coerce.number().min(0.5, "Radius must be at least 0.5 km").max(50, "Radius can be at most 50 km"),
    delivery_base_fee: intIn(0, 2000, "Base fee"),
    delivery_fee_per_km: intIn(0, 500, "Fee per km"),
    min_order: intIn(0, 100000, "Minimum order"),
  })
  .refine((v) => inKenya(v.lat, v.lng), { path: ["lat"], message: "That location isn't in Kenya. Use the location button at your kibanda." })
  .refine((v) => v.offers_pickup || v.offers_delivery, { path: ["offers_pickup"], message: "Offer pick-up, delivery or both" });

export const MenuItemSchema = z.object({
  name: text(80, 2),
  description: longText(240),
  price: intIn(1, 100000, "Price"),
  category: z.enum(["breakfast", "nyama", "chicken", "fish", "chips", "ugali", "chapati", "pilau", "drinks", "other"], {
    message: "Choose a category",
  }),
  image: ownImage,
  available: checkbox,
  featured: checkbox,
  sort_order: intIn(0, 999, "Order"),
});

export const ORDER_STATUSES = ["new", "accepted", "preparing", "on_the_way", "completed", "cancelled"] as const;

/** Reads the 7-day hours editor out of FormData (fields hours.N.open / .close / .closed). */
export function hoursFromForm(fd: FormData) {
  return Array.from({ length: 7 }, (_, i) => ({
    open: String(fd.get(`hours.${i}.open`) ?? ""),
    close: String(fd.get(`hours.${i}.close`) ?? ""),
    closed: fd.get(`hours.${i}.closed`) === "on",
  }));
}

export type FieldErrors = Record<string, string>;

export function flatErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] === "hours" ? "hours" : String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
