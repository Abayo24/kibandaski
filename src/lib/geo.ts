import type { DeliverySettings } from "@/types/domain";

/** Great-circle distance in km (same formula as public.distance_km in SQL). */
export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

export type DeliveryQuote =
  | { ok: true; distanceKm: number; fee: number }
  | { ok: false; reason: "no_delivery" | "out_of_range"; distanceKm?: number };

/** Mirrors place_order(): base fee + whole km (rounded up) × per-km fee. */
export function quoteDelivery(
  vendor: { lat: number; lng: number; delivery: Pick<DeliverySettings, "offersDelivery" | "radiusKm" | "baseFee" | "feePerKm"> },
  customer: { lat: number; lng: number },
): DeliveryQuote {
  if (!vendor.delivery.offersDelivery) return { ok: false, reason: "no_delivery" };
  const d = distanceKm(vendor.lat, vendor.lng, customer.lat, customer.lng);
  if (d > vendor.delivery.radiusKm) return { ok: false, reason: "out_of_range", distanceKm: d };
  return { ok: true, distanceKm: d, fee: vendor.delivery.baseFee + Math.ceil(d) * vendor.delivery.feePerKm };
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.max(50, Math.round((km * 1000) / 50) * 50)} m` : `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

export const mapsLink = (lat: number, lng: number) => `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
export const directionsLink = (lat: number, lng: number) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}`;
