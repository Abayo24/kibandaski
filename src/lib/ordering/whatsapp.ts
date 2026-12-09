import { formatKES } from "@/lib/format";
import { mapsLink } from "@/lib/geo";
import type { PlacedOrder } from "@/types/domain";
import type { CheckoutInput } from "./validation";

export interface OrderLine {
  name: string;
  quantity: number;
  unitPrice: number;
}

export function orderTotal(lines: OrderLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);
}

/**
 * Plain-text order message sent to the kibandaski on WhatsApp.
 * Prices come from the server's confirmed order, never from the browser.
 */
export function buildOrderMessage(
  order: PlacedOrder,
  customer: CheckoutInput,
  pin: { lat: number; lng: number } | null,
): string {
  const items = order.lines.map((l) => `${l.qty}x ${l.name} - ${formatKES(l.qty * l.unitPrice)}`);
  const parts = [
    `Hello ${order.vendorName},`,
    `I would like to place an order (#${order.code}):`,
    "",
    ...items,
    "",
    `Subtotal: ${formatKES(order.subtotal)}`,
  ];
  if (customer.fulfilment === "delivery") {
    parts.push(
      order.deliveryFee === null
        ? "Delivery: fee to be confirmed"
        : `Delivery (${order.distanceKm?.toFixed(1)} km): ${formatKES(order.deliveryFee)}`,
    );
  }
  parts.push(`Total: ${formatKES(order.total)}`, "", `Name: ${customer.name}`, `Phone: ${customer.phone}`);
  if (customer.fulfilment === "pickup") {
    parts.push("Pickup: I'll collect from the kibanda");
  } else {
    parts.push(`Location: ${customer.location}`);
    if (pin) parts.push(`Map pin: ${mapsLink(pin.lat, pin.lng)}`);
  }
  if (customer.notes) parts.push("", "Order notes:", customer.notes);
  return parts.join("\n");
}

/** wa.me deep link. `number` must be digits only in international format. */
export function whatsappLink(number: string, message?: string): string {
  const base = `https://wa.me/${number.replace(/\D/g, "")}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** "0712 345 678" -> "254712345678"; returns null if not a Kenyan mobile number. */
export function toInternational(raw: string): string | null {
  const d = raw.replace(/[\s\-()+]/g, "");
  const m = /^(?:254|0)?([17]\d{8})$/.exec(d);
  return m ? `254${m[1]}` : null;
}

/** "254712345678" -> "0712 345 678" */
export function toLocalDisplay(intl: string): string {
  const m = /^254(\d{3})(\d{3})(\d{3})$/.exec(intl);
  return m ? `0${m[1]} ${m[2]} ${m[3]}` : intl;
}
