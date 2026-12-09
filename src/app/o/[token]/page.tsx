import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/components/vendor/AutoRefresh";
import { buttonClass } from "@/components/ui/button";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { formatKES } from "@/lib/format";
import { directionsLink } from "@/lib/geo";
import { getOrderTracking } from "@/lib/data/marketplace";
import { whatsappLink } from "@/lib/ordering/whatsapp";
import type { OrderStatus, OrderTracking } from "@/types/domain";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

function steps(o: OrderTracking): { status: OrderStatus; label: string; text: string }[] {
  return [
    { status: "new", label: "Sent", text: `Waiting for ${o.vendor.name} to confirm.` },
    { status: "accepted", label: "Confirmed", text: "Your order is confirmed." },
    { status: "preparing", label: "Cooking", text: "Your food is being prepared." },
    ...(o.fulfilment === "delivery"
      ? [{ status: "on_the_way" as const, label: "On the way", text: "Your rider is on the way." }]
      : []),
    { status: "completed", label: o.fulfilment === "delivery" ? "Delivered" : "Collected", text: "Enjoy your meal!" },
  ];
}

export default async function TrackOrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const order = await getOrderTracking(token);
  if (!order) notFound();

  const list = steps(order);
  const current = list.findIndex((s) => s.status === order.status);
  const cancelled = order.status === "cancelled";
  const done = order.status === "completed";
  const time = (iso: string) =>
    new Intl.DateTimeFormat("en-KE", { timeZone: "Africa/Nairobi", hour: "numeric", minute: "2-digit", weekday: "short" }).format(new Date(iso));

  return (
    <section className="container-page max-w-2xl py-10 sm:py-14">
      {!done && !cancelled && <AutoRefresh seconds={30} />}
      <p className="font-bold text-sukuma">Order #{order.code}</p>
      <h1 className="display mt-2 text-[clamp(2.4rem,8vw,4rem)] text-ember">
        {cancelled ? "Order cancelled" : done ? list[list.length - 1]!.label + "!" : list[Math.max(current, 0)]!.label}
      </h1>
      <p className="mt-2 text-lg text-cocoa-700">
        {cancelled
          ? `${order.vendor.name} couldn't take this order. Message them, or try another kibandaski nearby.`
          : list[Math.max(current, 0)]!.text}
      </p>

      {!cancelled && (
        <ol className="mt-8 space-y-3" aria-label="Order progress">
          {list.map((s, i) => {
            const state = i < current || done ? "done" : i === current ? "now" : "next";
            return (
              <li key={s.status} className="flex items-center gap-3" aria-current={state === "now" ? "step" : undefined}>
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full font-black ${
                    state === "done" ? "bg-sukuma text-cream" : state === "now" ? "bg-maize text-cocoa ring-4 ring-maize/40" : "bg-sand text-cocoa-500"
                  }`}
                >
                  {state === "done" ? <CheckIcon className="size-5" /> : i + 1}
                </span>
                <span className={`text-lg ${state === "next" ? "text-cocoa-500" : "font-bold"}`}>{s.label}</span>
                <span className="sr-only">{state === "done" ? "(done)" : state === "now" ? "(current step)" : "(not yet)"}</span>
              </li>
            );
          })}
        </ol>
      )}

      <div className="mt-8 rounded-4xl bg-sand p-5 sm:p-6">
        <p className="font-bold">
          {order.vendor.name} · {order.fulfilment === "delivery" ? "Delivery" : "Pick-up"} · ordered {time(order.createdAt)}
        </p>
        <ul className="mt-3 space-y-1">
          {order.items.map((l) => (
            <li key={l.id} className="flex justify-between gap-3">
              <span>
                <strong>{l.qty}×</strong> {l.name}
              </span>
              <span className="tabular-nums">{formatKES(l.qty * l.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-0.5 border-t border-dashed border-cocoa/20 pt-2">
          {order.fulfilment === "delivery" && (
            <div className="flex justify-between text-sm">
              <dt>Delivery</dt>
              <dd>{order.deliveryFee !== null ? formatKES(order.deliveryFee) : "Confirm with the kibandaski"}</dd>
            </div>
          )}
          <div className="flex justify-between text-lg font-extrabold">
            <dt>Total</dt>
            <dd className="text-ember">{formatKES(order.total)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-sm text-cocoa-500">Pay {order.vendor.name} directly, as you agree on WhatsApp.</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
        <a
          href={whatsappLink(order.vendor.whatsapp, `Hello ${order.vendor.name}, about my order #${order.code}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass("whatsapp", "lg")}
        >
          <WhatsAppIcon className="size-5" />
          Message {order.vendor.name}
        </a>
        {order.fulfilment === "pickup" && (
          <a href={directionsLink(order.vendor.lat, order.vendor.lng)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "lg")}>
            Directions to pick up
          </a>
        )}
        <Link href={`/k/${order.vendor.slug}`} className={buttonClass("ghost", "lg")}>
          Order again
        </Link>
      </div>
      {!done && !cancelled && <p className="mt-6 text-sm text-cocoa-500">This page updates by itself. Last change {time(order.updatedAt)}.</p>}
    </section>
  );
}
