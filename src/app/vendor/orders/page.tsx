import type { Metadata } from "next";
import Link from "next/link";
import { setOrderStatus } from "../actions";
import { AutoRefresh } from "@/components/vendor/AutoRefresh";
import { VendorNav } from "@/components/vendor/VendorNav";
import { buttonClass } from "@/components/ui/button";
import { PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { toOrder } from "@/lib/data/mappers";
import { formatKES } from "@/lib/format";
import { mapsLink } from "@/lib/geo";
import { toInternational, whatsappLink } from "@/lib/ordering/whatsapp";
import { requireVendor } from "@/lib/vendor/session";
import type { Order, OrderStatus } from "@/types/domain";

export const metadata: Metadata = { title: "Orders" };

const LABEL: Record<OrderStatus, string> = {
  new: "New",
  accepted: "Accepted",
  preparing: "Cooking",
  on_the_way: "On the way",
  completed: "Completed",
  cancelled: "Cancelled",
};
const BADGE: Record<OrderStatus, string> = {
  new: "bg-ember text-cream",
  accepted: "bg-maize text-cocoa",
  preparing: "bg-maize text-cocoa",
  on_the_way: "bg-sukuma text-cream",
  completed: "bg-cocoa/15 text-cocoa",
  cancelled: "bg-cocoa/15 text-cocoa-500",
};

/** The one or two sensible next steps for each status. */
function nextSteps(o: Order): { status: OrderStatus; label: string; primary?: boolean }[] {
  switch (o.status) {
    case "new":
      return [{ status: "accepted", label: "Accept", primary: true }, { status: "cancelled", label: "Decline" }];
    case "accepted":
      return [{ status: "preparing", label: "Start cooking", primary: true }, { status: "cancelled", label: "Cancel" }];
    case "preparing":
      return o.fulfilment === "delivery"
        ? [{ status: "on_the_way", label: "Out for delivery", primary: true }]
        : [{ status: "completed", label: "Collected", primary: true }];
    case "on_the_way":
      return [{ status: "completed", label: "Delivered", primary: true }];
    default:
      return [];
  }
}

const time = (iso: string) =>
  new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", weekday: "short", hour: "numeric", minute: "2-digit" }).format(new Date(iso));

const VIEWS = {
  active: { label: "Active", statuses: ["new", "accepted", "preparing", "on_the_way"] as OrderStatus[] },
  done: { label: "Completed", statuses: ["completed"] as OrderStatus[] },
  cancelled: { label: "Cancelled", statuses: ["cancelled"] as OrderStatus[] },
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const { view: v } = await searchParams;
  const view = (v && v in VIEWS ? v : "active") as keyof typeof VIEWS;
  const { sb, vendor, isAdmin } = await requireVendor();
  const since = new Date(Date.now() - 14 * 86400_000).toISOString();
  const { data } = await sb
    .from("orders")
    .select("*")
    .eq("vendor_id", vendor.id)
    .gte("created_at", since)
    .in("status", VIEWS[view].statuses)
    .order("created_at", { ascending: false })
    .limit(100);
  const orders = (data ?? []).map(toOrder);
  const { count: newCount } = await sb.from("orders").select("id", { count: "exact", head: true }).eq("vendor_id", vendor.id).eq("status", "new");

  return (
    <div className="space-y-6">
      <AutoRefresh newOrders={newCount ?? 0} />
      <h1 className="display text-[clamp(2.4rem,7vw,4rem)] text-ember">Orders</h1>
      <VendorNav active="/vendor/orders" slug={vendor.status === "approved" ? vendor.slug : undefined} isAdmin={isAdmin} newOrders={newCount ?? 0} />

      <nav aria-label="Order filter" className="flex flex-wrap gap-2">
        {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((k) => (
          <Link
            key={k}
            href={`/vendor/orders?view=${k}`}
            aria-current={view === k ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-full border-2 border-cocoa px-4 font-bold aria-[current=page]:bg-cocoa aria-[current=page]:text-cream"
          >
            {VIEWS[k].label}
          </Link>
        ))}
      </nav>
      <p className="text-sm text-cocoa-500">Updates every 30 seconds. Orders also arrive in your WhatsApp. Showing the last 14 days.</p>

      {orders.length === 0 ? (
        <p className="rounded-4xl bg-sand p-8 text-center text-lg">
          {view === "active" ? "No active orders right now. New ones will appear here." : "Nothing here yet."}
        </p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {orders.map((o) => {
            const customerWa = toInternational(o.customerPhone);
            return (
              <li key={o.id} className={`rounded-4xl p-5 ${o.status === "new" ? "bg-maize/30 ring-2 ring-ember" : "bg-sand"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="display text-2xl">#{o.code}</p>
                    <p className="text-sm text-cocoa-500">{time(o.createdAt)}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-sm font-bold ${BADGE[o.status]}`}>{LABEL[o.status]}</span>
                </div>

                <ul className="mt-3 space-y-1">
                  {o.items.map((l) => (
                    <li key={l.id} className="flex justify-between gap-3">
                      <span>
                        <strong>{l.qty}×</strong> {l.name}
                      </span>
                      <span className="tabular-nums">{formatKES(l.qty * l.unitPrice)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-0.5 border-t border-dashed border-cocoa/20 pt-2 text-sm">
                  {o.fulfilment === "delivery" && (
                    <div className="flex justify-between">
                      <dt>Delivery{o.distanceKm !== null && ` (${o.distanceKm.toFixed(1)} km)`}</dt>
                      <dd>{o.deliveryFee !== null ? formatKES(o.deliveryFee) : "Agree with customer"}</dd>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-extrabold">
                    <dt>Total</dt>
                    <dd className="text-ember">{formatKES(o.total)}</dd>
                  </div>
                </dl>

                <div className="mt-3 rounded-2xl bg-cream p-3">
                  <p className="font-bold">
                    {o.customerName} · {o.fulfilment === "delivery" ? "Delivery" : "Pick-up"}
                  </p>
                  {o.locationText && <p className="text-cocoa-700">{o.locationText}</p>}
                  {o.notes && <p className="mt-1 text-cocoa-700">&ldquo;{o.notes}&rdquo;</p>}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <a href={`tel:${o.customerPhone}`} className={buttonClass("outline", "sm")}>
                      <PhoneIcon className="size-4" /> Call
                    </a>
                    {customerWa && (
                      <a
                        href={whatsappLink(customerWa, `Hi ${o.customerName}, ${vendor.name} here about your order #${o.code}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonClass("whatsapp", "sm")}
                      >
                        <WhatsAppIcon className="size-4" /> WhatsApp
                      </a>
                    )}
                    {o.lat !== null && o.lng !== null && (
                      <a href={mapsLink(o.lat, o.lng)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "sm")}>
                        <PinIcon className="size-4" /> Map
                      </a>
                    )}
                  </div>
                </div>

                {nextSteps(o).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {nextSteps(o).map((s) => (
                      <form key={s.status} action={setOrderStatus}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value={s.status} />
                        <button type="submit" className={buttonClass(s.primary ? "primary" : "ghost", "md")}>
                          {s.label}
                        </button>
                      </form>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
