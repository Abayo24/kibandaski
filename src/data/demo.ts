import { dishById } from "@/data/menu";
import { DEFAULT_HOURS } from "@/lib/hours";
import type { DayHours, MenuItem, Vendor } from "@/types/domain";

/**
 * DEMO kibandaskis. Used only while Supabase is not configured, so the
 * site works (and Vercel builds pass) out of the box. They're labelled
 * "Demo" in the UI and all route WhatsApp orders to the platform number.
 */

const DEMO_WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "") || "254769622996";
const T = "2026-09-01T08:00:00.000Z";
const LATE: DayHours[] = Array.from({ length: 7 }, () => ({ open: "06:00", close: "23:30", closed: false }));

type DemoSeed = Pick<Vendor, "slug" | "name" | "tagline" | "description" | "county" | "town" | "address" | "lat" | "lng"> & {
  cover: string;
  hours?: DayHours[];
  delivery: Partial<Vendor["delivery"]>;
  dishes: string[];
};

const seeds: DemoSeed[] = [
  {
    slug: "kibandaski-cbd",
    name: "Kibandaski CBD",
    tagline: "Chakula cha kibandaski, ladha ya kweli.",
    description: "Fresh, filling Kenyan meals for good days, busy days and every craving in between.",
    county: "Nairobi",
    town: "Nairobi CBD",
    address: "Moi Avenue, near the Archives",
    lat: -1.2841,
    lng: 36.8233,
    cover: "/images/mishkaki-chips.webp",
    hours: LATE,
    delivery: { offersDelivery: true, radiusKm: 5, baseFee: 50, feePerKm: 20 },
    dishes: ["chai-mandazi", "beef-samosa", "chai-maziwa", "nyama-choma", "beef-stew", "mbuzi-fry", "mishkaki-chips",
      "chicken-chips", "kuku-fry", "rice-chicken", "fish-chips", "chips-plain", "chips-masala", "ugali-beef",
      "ugali-sukuma", "ugali-fish", "chapati-beef", "chapati-2", "pilau-beef", "pilau-chicken", "passion-juice", "tropical-juice"],
  },
  {
    slug: "westlands-kuku-spot",
    name: "Westlands Kuku Spot",
    tagline: "Crispy kuku, hot chips, no stress.",
    description: "Chicken every way you like it, fried fresh to order.",
    county: "Nairobi",
    town: "Westlands",
    address: "Mpaka Road",
    lat: -1.2676,
    lng: 36.8108,
    cover: "/images/chicken-chips.webp",
    hours: LATE,
    delivery: { offersDelivery: true, radiusKm: 6, baseFee: 60, feePerKm: 25, minOrder: 300 },
    dishes: ["chicken-chips", "kuku-fry", "rice-chicken", "chips-plain", "chips-masala", "passion-juice", "tropical-juice"],
  },
  {
    slug: "mama-pilau-mombasa",
    name: "Mama Pilau",
    tagline: "Coastal pilau, just like home.",
    description: "Spiced pilau, samosas and chai from the heart of Old Town.",
    county: "Mombasa",
    town: "Old Town",
    address: "Near Fort Jesus",
    lat: -4.062,
    lng: 39.678,
    cover: "/images/pilau-beef.webp",
    hours: LATE,
    delivery: { offersDelivery: true, radiusKm: 4, baseFee: 50, feePerKm: 20 },
    dishes: ["pilau-beef", "pilau-chicken", "beef-samosa", "chai-maziwa", "fish-chips", "passion-juice"],
  },
  {
    slug: "choma-zone-nakuru",
    name: "Choma Zone",
    tagline: "Weekend choma, every day.",
    description: "Goat and beef off the grill with ugali and kachumbari.",
    county: "Nakuru",
    town: "Nakuru Town",
    address: "Kenyatta Avenue",
    lat: -0.2833,
    lng: 36.0667,
    cover: "/images/nyama-choma.webp",
    hours: LATE,
    delivery: { offersDelivery: true, radiusKm: 5, baseFee: 40, feePerKm: 20 },
    dishes: ["nyama-choma", "mbuzi-fry", "mishkaki-chips", "ugali-sukuma", "ugali-beef", "chips-plain"],
  },
  {
    slug: "lakeside-fish-kisumu",
    name: "Lakeside Fish Kibanda",
    tagline: "Tilapia from the lake, ugali from the pot.",
    description: "Fresh fish, fried or wet-fry, with ugali and greens. Pick-up only.",
    county: "Kisumu",
    town: "Dunga Beach",
    address: "Dunga Beach road",
    lat: -0.145,
    lng: 34.74,
    cover: "/images/ugali-fish.webp",
    hours: DEFAULT_HOURS.map((h, i) => (i === 0 ? { ...h, closed: true } : h)),
    delivery: { offersDelivery: false },
    dishes: ["ugali-fish", "fish-chips", "ugali-sukuma", "chapati-2", "chai-maziwa"],
  },
  {
    slug: "eldoret-chapati-hub",
    name: "Chapati Hub",
    tagline: "Soft layers, rolled by hand.",
    description: "Chapati with stew, breakfast chai and mandazi for the champions' city.",
    county: "Uasin Gishu",
    town: "Eldoret",
    address: "Uganda Road",
    lat: 0.518,
    lng: 35.275,
    cover: "/images/chapati.webp",
    hours: LATE,
    delivery: { offersDelivery: true, radiusKm: 3, baseFee: 40, feePerKm: 15 },
    dishes: ["chapati-beef", "chapati-2", "beef-stew", "chai-mandazi", "tropical-juice"],
  },
];

export const demoVendors: Vendor[] = seeds.map((s, i) => ({
  id: `demo-${i + 1}`,
  slug: s.slug,
  name: s.name,
  tagline: s.tagline,
  description: s.description,
  whatsapp: DEMO_WHATSAPP,
  county: s.county,
  town: s.town,
  address: s.address,
  lat: s.lat,
  lng: s.lng,
  coverImage: s.cover,
  status: "approved",
  isOpen: true,
  hours: s.hours ?? DEFAULT_HOURS,
  delivery: { offersPickup: true, offersDelivery: false, radiusKm: 3, baseFee: 50, feePerKm: 20, minOrder: 0, ...s.delivery },
  createdAt: T,
  updatedAt: T,
}));

export const demoItems: MenuItem[] = seeds.flatMap((s, vi) =>
  s.dishes.flatMap((dishId, order) => {
    const d = dishById.get(dishId);
    return d ? [{ ...d, id: `${s.slug}--${d.id}`, vendorId: `demo-${vi + 1}`, sortOrder: order }] : [];
  }),
);
