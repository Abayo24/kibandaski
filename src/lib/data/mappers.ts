import type { CategoryId, DayHours, MenuItem, Order, Vendor, VendorSummary } from "@/types/domain";
import { DEFAULT_HOURS } from "@/lib/hours";

/* Row shapes as returned by Supabase (snake_case). */
type Row = Record<string, unknown>;
const s = (v: unknown, d = "") => (typeof v === "string" ? v : d);
const n = (v: unknown, d = 0) => (v === null || v === undefined || v === "" ? d : Number(v));
const nn = (v: unknown) => (v === null || v === undefined ? null : Number(v));

const PLACEHOLDER = "/images/kachumbari.webp";

export function toVendor(r: Row): Vendor {
  const hours = Array.isArray(r.hours) && r.hours.length === 7 ? (r.hours as DayHours[]) : DEFAULT_HOURS;
  return {
    id: s(r.id),
    slug: s(r.slug),
    name: s(r.name),
    tagline: s(r.tagline),
    description: s(r.description),
    whatsapp: s(r.whatsapp),
    county: s(r.county),
    town: s(r.town),
    address: s(r.address),
    lat: n(r.lat),
    lng: n(r.lng),
    coverImage: s(r.cover_image) || null,
    status: (s(r.status, "pending") as Vendor["status"]),
    isOpen: r.is_open !== false,
    hours,
    delivery: {
      offersPickup: r.offers_pickup !== false,
      offersDelivery: r.offers_delivery === true,
      radiusKm: n(r.delivery_radius_km, 3),
      baseFee: n(r.delivery_base_fee, 50),
      feePerKm: n(r.delivery_fee_per_km, 20),
      minOrder: n(r.min_order, 0),
    },
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
  };
}

export function toItem(r: Row): MenuItem {
  const name = s(r.name);
  return {
    id: s(r.id),
    vendorId: s(r.vendor_id),
    name,
    description: s(r.description),
    price: n(r.price),
    category: (s(r.category, "other") as CategoryId),
    image: { src: s(r.image) || PLACEHOLDER, alt: s(r.image) ? name : "" },
    available: r.available !== false,
    featured: r.featured === true,
    sortOrder: n(r.sort_order),
    createdAt: s(r.created_at),
    updatedAt: s(r.updated_at),
  };
}

export function toSummary(r: Row): VendorSummary {
  return {
    id: s(r.id),
    slug: s(r.slug),
    name: s(r.name),
    tagline: s(r.tagline),
    county: s(r.county),
    town: s(r.town),
    lat: n(r.lat),
    lng: n(r.lng),
    coverImage: s(r.cover_image) || null,
    openNow: r.open_now === true,
    delivery: {
      offersPickup: r.offers_pickup !== false,
      offersDelivery: r.offers_delivery === true,
      radiusKm: n(r.delivery_radius_km, 3),
      baseFee: n(r.delivery_base_fee, 50),
      feePerKm: n(r.delivery_fee_per_km, 20),
    },
    minPrice: nn(r.min_price),
    itemCount: n(r.item_count),
    distanceKm: nn(r.distance_km),
  };
}

export function toOrder(r: Row): Order {
  const items = Array.isArray(r.items) ? (r.items as Row[]) : [];
  return {
    id: s(r.id),
    vendorId: s(r.vendor_id),
    code: s(r.code),
    items: items.map((i) => ({ id: s(i.id), name: s(i.name), qty: n(i.qty), unitPrice: n(i.unit_price) })),
    subtotal: n(r.subtotal),
    deliveryFee: nn(r.delivery_fee),
    total: n(r.total),
    fulfilment: s(r.fulfilment) === "delivery" ? "delivery" : "pickup",
    customerName: s(r.customer_name),
    customerPhone: s(r.customer_phone),
    locationText: s(r.location_text) || null,
    lat: nn(r.lat),
    lng: nn(r.lng),
    distanceKm: nn(r.distance_km),
    notes: s(r.notes) || null,
    status: s(r.status, "new") as Order["status"],
    createdAt: s(r.created_at),
  };
}
