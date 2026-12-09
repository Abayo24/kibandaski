import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { OrderError, placeOrder } from "@/lib/data/marketplace";
import { ORDER_ERROR_MESSAGES as MESSAGES } from "@/lib/ordering/errors";
import { validateCheckout } from "@/lib/ordering/validation";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/**
 * POST /api/orders — records the order with the kibandaski and returns the
 * server-priced order for the WhatsApp message. Prices and delivery fees are
 * always recalculated on the server (see place_order in the SQL migration).
 */
const Body = z.object({
  slug: z.string().regex(/^[a-z0-9-]{3,50}$/),
  items: z.array(z.object({ id: z.string().min(1).max(100), qty: z.number().int().min(1).max(20) })).min(1).max(30),
  fulfilment: z.enum(["delivery", "pickup"]),
  name: z.string().max(100),
  phone: z.string().max(20),
  location: z.string().max(200).default(""),
  notes: z.string().max(400).default(""),
  lat: z.number().min(-5).max(5.5).nullable().default(null),
  lng: z.number().min(33.5).max(42.5).nullable().default(null),
});

function originHost(origin: string): string | null {
  try {
    return new URL(origin).host;
  } catch {
    return null; // e.g. "Origin: null" from sandboxed frames
  }
}

export async function POST(req: NextRequest) {
  // Same-origin only (blocks other sites from posting orders through a visitor's browser).
  const origin = req.headers.get("origin");
  if (origin && originHost(origin) !== req.headers.get("host")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (Number(req.headers.get("content-length") ?? 0) > 16_000) {
    return NextResponse.json({ error: "Request too large" }, { status: 413 });
  }
  const limit = rateLimit(`orders:${clientKey(req.headers)}`, { limit: 10, windowMs: 10 * 60_000 });
  if (!limit.ok) return NextResponse.json({ error: MESSAGES.too_many_orders, code: "too_many_orders" }, { status: 429 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid order", code: "invalid_items" }, { status: 400 });
  const b = parsed.data;

  const { data: customer, errors } = validateCheckout({
    name: b.name, phone: b.phone, fulfilment: b.fulfilment, location: b.location, notes: b.notes,
  });
  if (!customer) return NextResponse.json({ error: "Please check your details.", fields: errors }, { status: 422 });

  try {
    const order = await placeOrder({
      slug: b.slug,
      items: b.items,
      fulfilment: customer.fulfilment,
      name: customer.name,
      phone: customer.phone,
      location: customer.location,
      notes: customer.notes,
      lat: customer.fulfilment === "delivery" ? b.lat : null,
      lng: customer.fulfilment === "delivery" ? b.lng : null,
    });
    return NextResponse.json({ order, customer }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    const code = e instanceof OrderError ? e.code : "unknown";
    if (code === "unknown") console.error(e);
    return NextResponse.json({ error: MESSAGES[code], code }, { status: code === "unknown" ? 500 : 409 });
  }
}
