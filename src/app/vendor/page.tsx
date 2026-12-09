import type { Metadata } from "next";
import Link from "next/link";
import { toggleOpen } from "./actions";
import { VendorNav } from "@/components/vendor/VendorNav";
import { AutoRefresh } from "@/components/vendor/AutoRefresh";
import { ShareButton } from "@/components/market/ShareButton";
import { buttonClass } from "@/components/ui/button";
import { CheckIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { site } from "@/config/site";
import { formatKES } from "@/lib/format";
import { isOpenNow, nairobiDayStartISO } from "@/lib/hours";
import { requireVendor } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Today" };

export default async function VendorHome({ searchParams }: { searchParams: Promise<{ password?: string }> }) {
  const { password } = await searchParams;
  const { sb, vendor, isAdmin } = await requireVendor();
  const [{ data: today }, { count: itemCount }] = await Promise.all([
    sb.from("orders").select("status,total").eq("vendor_id", vendor.id).gte("created_at", nairobiDayStartISO()),
    sb.from("menu_items").select("id", { count: "exact", head: true }).eq("vendor_id", vendor.id),
  ]);
  const orders = today ?? [];
  const newCount = orders.filter((o) => o.status === "new").length;
  const done = orders.filter((o) => o.status === "completed");
  const openNow = isOpenNow(vendor.hours, vendor.isOpen);
  const pageUrl = `${site.url}/k/${vendor.slug}`;

  const checklist = [
    { done: (itemCount ?? 0) >= 3, label: "Add at least 3 dishes", href: "/vendor/menu/new" },
    { done: Boolean(vendor.coverImage), label: "Add a cover photo", href: "/vendor/settings" },
    { done: vendor.delivery.offersDelivery || vendor.delivery.offersPickup, label: "Set delivery or pick-up", href: "/vendor/settings" },
    { done: vendor.status === "approved", label: "Get approved (we check new listings)", href: null },
  ];

  return (
    <div className="space-y-6">
      <AutoRefresh newOrders={newCount} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-semibold text-cocoa-500">Habari! 👋</p>
          <h1 className="display text-[clamp(2.4rem,7vw,4rem)] text-ember">{vendor.name}</h1>
        </div>
      </div>
      <VendorNav active="/vendor" slug={vendor.status === "approved" ? vendor.slug : undefined} isAdmin={isAdmin} newOrders={newCount} />

      {password === "updated" && <p role="status" className="rounded-2xl bg-sukuma-100 px-4 py-3 font-semibold text-sukuma">Password updated.</p>}
      {vendor.status === "pending" && (
        <p className="rounded-3xl bg-maize/40 p-4 font-semibold">
          Your listing is waiting for approval. Finish the checklist below; customers will see your page once we&apos;ve checked it.
        </p>
      )}
      {vendor.status === "suspended" && (
        <p className="rounded-3xl bg-ember/10 p-4 font-semibold text-ember-700">Your listing is paused and hidden from customers. Contact support to find out why.</p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <form action={toggleOpen} className={`on-dark rounded-4xl p-5 text-cream ${vendor.isOpen ? "bg-sukuma" : "bg-cocoa"}`}>
          <input type="hidden" name="open" value={String(!vendor.isOpen)} />
          <p className="text-sm font-bold uppercase tracking-widest opacity-80">Taking orders?</p>
          <p className="display mt-1 text-4xl">{openNow ? "Open now" : vendor.isOpen ? "Outside hours" : "Closed today"}</p>
          <p className="mt-1 text-sm opacity-90">
            {vendor.isOpen ? "Customers can order during your opening hours." : "You're hidden from ordering until you switch back on."}
          </p>
          <button type="submit" className={buttonClass(vendor.isOpen ? "cream" : "primary", "md", "mt-4 w-full")}>
            {vendor.isOpen ? "Close for today" : "Open again"}
          </button>
        </form>
        <Link href="/vendor/orders" className="rounded-4xl bg-sand p-5 transition-colors hover:bg-sand-deep">
          <p className="text-sm font-bold uppercase tracking-widest text-cocoa-500">Orders today</p>
          <p className="display mt-1 text-5xl text-cocoa">{orders.length}</p>
          <p className="mt-1 font-semibold text-ember">{newCount > 0 ? `${newCount} waiting for you →` : "All caught up"}</p>
        </Link>
        <div className="rounded-4xl bg-sand p-5">
          <p className="text-sm font-bold uppercase tracking-widest text-cocoa-500">Completed sales today</p>
          <p className="display mt-1 text-5xl text-cocoa">{formatKES(done.reduce((t, o) => t + (o.total ?? 0), 0))}</p>
          <p className="mt-1 text-sm text-cocoa-500">{done.length} completed order{done.length === 1 ? "" : "s"}</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section aria-labelledby="checklist" className="rounded-4xl bg-sand p-5 sm:p-6">
          <h2 id="checklist" className="display text-3xl">Getting set up</h2>
          <ul className="mt-4 space-y-2">
            {checklist.map((c) => (
              <li key={c.label} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
                <span className={`grid size-7 shrink-0 place-items-center rounded-full ${c.done ? "bg-sukuma text-cream" : "border-2 border-cocoa/30"}`}>
                  {c.done && <CheckIcon className="size-4" />}
                  <span className="sr-only">{c.done ? "Done:" : "To do:"}</span>
                </span>
                {c.href && !c.done ? (
                  <Link href={c.href} className="font-semibold underline underline-offset-2">{c.label}</Link>
                ) : (
                  <span className={c.done ? "text-cocoa-500 line-through" : "font-semibold"}>{c.label}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="share" className="on-dark rounded-4xl bg-ember p-5 text-cream sm:p-6">
          <h2 id="share" className="display text-3xl">Share your page</h2>
          <p className="mt-2 text-cream/90">Post your link on WhatsApp status, Facebook or a poster at your kibanda.</p>
          <p className="mt-4 break-all rounded-2xl bg-ember-700 px-4 py-3 font-mono text-sm">{pageUrl}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Order from ${vendor.name} on WhatsApp 🍲 See our menu: ${pageUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass("primary", "md")}
            >
              <WhatsAppIcon className="size-5" />
              Share on WhatsApp
            </a>
            <ShareButton url={pageUrl} title={vendor.name} label="Copy link" className="!text-cream hover:!bg-ember-700" />
          </div>
          {vendor.status !== "approved" && <p className="mt-3 text-sm text-cream/80">Your link starts working once you&apos;re approved.</p>}
        </section>
      </div>
    </div>
  );
}
