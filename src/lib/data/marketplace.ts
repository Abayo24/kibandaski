import "server-only";
import { demoItems, demoVendors } from "@/data/demo";
import { distanceKm, quoteDelivery } from "@/lib/geo";
import { isOpenNow } from "@/lib/hours";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabasePublic } from "@/lib/supabase/server";
import { toItem, toSummary, toVendor } from "./mappers";
import type { Fulfilment, MenuItem, OrderTracking, PlacedOrder, Vendor, VendorSummary } from "@/types/domain";

/**
 * Public marketplace data. Uses Supabase when configured, otherwise the
 * built-in demo kibandaskis. Callers never need to know which.
 */

export const isDemoMode = !isSupabaseConfigured;

export interface VendorQuery {
  lat?: number;
  lng?: number;
  radiusKm?: number;
  county?: string;
  q?: string;
  limit?: number;
}

export async function findVendors(query: VendorQuery = {}): Promise<VendorSummary[]> {
  const radius = Math.min(Math.max(query.radiusKm ?? 10, 0.5), 100);
  const limit = Math.min(Math.max(query.limit ?? 30, 1), 60);
  const hasPoint = typeof query.lat === "number" && typeof query.lng === "number";

  if (isSupabaseConfigured) {
    const { data, error } = await createSupabasePublic().rpc("nearby_vendors", {
      p_lat: hasPoint ? query.lat : null,
      p_lng: hasPoint ? query.lng : null,
      p_radius_km: radius,
      p_county: query.county || null,
      p_q: query.q?.trim() || null,
      p_limit: limit,
    });
    if (error) throw new Error(`nearby_vendors failed: ${error.message}`);
    return (data ?? []).map(toSummary);
  }

  const q = query.q?.trim().toLowerCase().slice(0, 50);
  return demoVendors
    .filter((v) => v.status === "approved")
    .filter((v) => !query.county || v.county === query.county)
    .filter((v) => {
      if (!q) return true;
      const items = demoItems.filter((i) => i.vendorId === v.id && i.available);
      return [v.name, v.town, ...items.map((i) => i.name)].some((t) => t.toLowerCase().includes(q));
    })
    .map((v) => demoSummary(v, hasPoint ? distanceKm(query.lat!, query.lng!, v.lat, v.lng) : null))
    .filter((v) => v.distanceKm === null || v.distanceKm <= radius)
    .sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity) || Number(b.openNow) - Number(a.openNow) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

function demoSummary(v: Vendor, d: number | null): VendorSummary {
  const items = demoItems.filter((i) => i.vendorId === v.id && i.available);
  return {
    id: v.id, slug: v.slug, name: v.name, tagline: v.tagline, county: v.county, town: v.town,
    lat: v.lat, lng: v.lng, coverImage: v.coverImage, openNow: isOpenNow(v.hours, v.isOpen),
    delivery: v.delivery, minPrice: items.length ? Math.min(...items.map((i) => i.price)) : null,
    itemCount: items.length, distanceKm: d,
  };
}

export async function getVendorPage(slug: string): Promise<{ vendor: Vendor; items: MenuItem[] } | null> {
  if (!/^[a-z0-9-]{3,50}$/.test(slug)) return null;
  if (isSupabaseConfigured) {
    const sb = createSupabasePublic();
    const { data: v } = await sb.from("vendors").select("*").eq("slug", slug).eq("status", "approved").maybeSingle();
    if (!v) return null;
    const { data: items } = await sb.from("menu_items").select("*").eq("vendor_id", v.id).order("sort_order").order("name");
    return { vendor: toVendor(v), items: (items ?? []).map(toItem) };
  }
  const vendor = demoVendors.find((v) => v.slug === slug);
  return vendor ? { vendor, items: demoItems.filter((i) => i.vendorId === vendor.id) } : null;
}

export async function listVendorSlugs(): Promise<{ slug: string; updatedAt: string; county: string }[]> {
  if (isSupabaseConfigured) {
    const { data } = await createSupabasePublic().from("vendors").select("slug, updated_at, county").eq("status", "approved").limit(5000);
    return (data ?? []).map((r) => ({ slug: r.slug as string, updatedAt: r.updated_at as string, county: r.county as string }));
  }
  return demoVendors.map((v) => ({ slug: v.slug, updatedAt: v.updatedAt, county: v.county }));
}

/* ------------------------------ Ordering ------------------------------ */

export interface OrderInput {
  slug: string;
  items: { id: string; qty: number }[];
  fulfilment: Fulfilment;
  name: string;
  phone: string;
  location: string;
  lat: number | null;
  lng: number | null;
  notes: string;
}

export type OrderErrorCode =
  | "vendor_not_found" | "vendor_closed" | "invalid_fulfilment" | "no_delivery" | "no_pickup"
  | "invalid_name" | "invalid_phone" | "invalid_notes" | "invalid_items" | "invalid_quantity"
  | "item_unavailable" | "below_minimum" | "invalid_location" | "out_of_range" | "too_many_orders" | "unknown";

export class OrderError extends Error {
  constructor(public code: OrderErrorCode) {
    super(code);
  }
}

const KNOWN: OrderErrorCode[] = ["vendor_not_found", "vendor_closed", "invalid_fulfilment", "no_delivery", "no_pickup",
  "invalid_name", "invalid_phone", "invalid_notes", "invalid_items", "invalid_quantity", "item_unavailable",
  "below_minimum", "invalid_location", "out_of_range", "too_many_orders"];

export async function placeOrder(input: OrderInput): Promise<PlacedOrder> {
  if (isSupabaseConfigured) {
    const { data, error } = await createSupabasePublic().rpc("place_order", {
      p_slug: input.slug,
      p_items: input.items,
      p_fulfilment: input.fulfilment,
      p_name: input.name,
      p_phone: input.phone,
      p_location: input.location || null,
      p_lat: input.lat,
      p_lng: input.lng,
      p_notes: input.notes || null,
    });
    if (error) {
      const code = KNOWN.find((k) => error.message.includes(k)) ?? "unknown";
      if (code === "unknown") console.error("place_order failed:", error.message);
      throw new OrderError(code);
    }
    const r = data as Record<string, unknown>;
    return {
      code: String(r.code),
      token: typeof r.token === "string" ? r.token : null,
      lines: ((r.lines as Record<string, unknown>[]) ?? []).map((l) => ({
        id: String(l.id), name: String(l.name), qty: Number(l.qty), unitPrice: Number(l.unit_price),
      })),
      subtotal: Number(r.subtotal),
      deliveryFee: r.delivery_fee === null ? null : Number(r.delivery_fee),
      total: Number(r.total),
      distanceKm: r.distance_km === null ? null : Number(r.distance_km),
      vendorWhatsapp: String(r.vendor_whatsapp),
      vendorName: String(r.vendor_name),
    };
  }
  return placeDemoOrder(input);
}

/** Same rules as the SQL place_order(), without saving anything. */
function placeDemoOrder(input: OrderInput): PlacedOrder {
  const v = demoVendors.find((x) => x.slug === input.slug);
  if (!v) throw new OrderError("vendor_not_found");
  if (!isOpenNow(v.hours, v.isOpen)) throw new OrderError("vendor_closed");
  if (input.fulfilment === "delivery" && !v.delivery.offersDelivery) throw new OrderError("no_delivery");
  if (input.fulfilment === "pickup" && !v.delivery.offersPickup) throw new OrderError("no_pickup");
  const lines = input.items.map(({ id, qty }) => {
    const it = demoItems.find((i) => i.id === id && i.vendorId === v.id && i.available);
    if (!it) throw new OrderError("item_unavailable");
    return { id: it.id, name: it.name, qty, unitPrice: it.price };
  });
  const subtotal = lines.reduce((t, l) => t + l.qty * l.unitPrice, 0);
  if (subtotal < v.delivery.minOrder) throw new OrderError("below_minimum");
  let fee: number | null = null;
  let dist: number | null = null;
  if (input.fulfilment === "delivery" && input.lat !== null && input.lng !== null) {
    const q = quoteDelivery(v, { lat: input.lat, lng: input.lng });
    if (!q.ok) throw new OrderError(q.reason);
    fee = q.fee;
    dist = Math.round(q.distanceKm * 100) / 100;
  }
  return {
    code: `DEMO${Math.random().toString(36).slice(2, 4).toUpperCase()}`,
    token: null,
    lines, subtotal, deliveryFee: fee, total: subtotal + (fee ?? 0), distanceKm: dist,
    vendorWhatsapp: v.whatsapp, vendorName: v.name,
  };
}

/* ------------------------------ Tracking ------------------------------ */

/** A customer's order by its secret token (last 14 days). Null if unknown or in demo mode. */
export async function getOrderTracking(token: string): Promise<OrderTracking | null> {
  if (!isSupabaseConfigured || !/^[0-9a-f-]{36}$/i.test(token)) return null;
  const { data, error } = await createSupabasePublic().rpc("get_order_status", { p_token: token });
  if (error || !data) return null;
  const r = data as Record<string, unknown>;
  const items = (r.items as Record<string, unknown>[]) ?? [];
  return {
    code: String(r.code),
    status: r.status as OrderTracking["status"],
    items: items.map((l) => ({ id: String(l.id), name: String(l.name), qty: Number(l.qty), unitPrice: Number(l.unit_price) })),
    subtotal: Number(r.subtotal),
    deliveryFee: r.delivery_fee === null ? null : Number(r.delivery_fee),
    total: Number(r.total),
    fulfilment: r.fulfilment === "delivery" ? "delivery" : "pickup",
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
    vendor: {
      name: String(r.vendor_name),
      slug: String(r.vendor_slug),
      whatsapp: String(r.vendor_whatsapp),
      lat: Number(r.vendor_lat),
      lng: Number(r.vendor_lng),
    },
  };
}
