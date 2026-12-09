import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { toggleMenuItem } from "../actions";
import { VendorNav } from "@/components/vendor/VendorNav";
import { buttonClass } from "@/components/ui/button";
import { PlusIcon } from "@/components/ui/Icons";
import { categories } from "@/data/categories";
import { toItem } from "@/lib/data/mappers";
import { formatKES } from "@/lib/format";
import { requireVendor } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Menu" };

export default async function MenuPage({ searchParams }: { searchParams: Promise<{ welcome?: string; saved?: string }> }) {
  const { welcome, saved } = await searchParams;
  const { sb, vendor, isAdmin } = await requireVendor();
  const { data } = await sb.from("menu_items").select("*").eq("vendor_id", vendor.id).order("sort_order").order("name");
  const items = (data ?? []).map(toItem);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(2.4rem,7vw,4rem)] text-ember">Your menu</h1>
        <Link href="/vendor/menu/new" className={buttonClass("primary", "md")}>
          <PlusIcon className="size-5" />
          Add dish
        </Link>
      </div>
      <VendorNav active="/vendor/menu" slug={vendor.status === "approved" ? vendor.slug : undefined} isAdmin={isAdmin} />

      {welcome && (
        <p className="rounded-3xl bg-sukuma-100 p-4 font-semibold text-sukuma">
          Karibu! Your kibandaski is saved. Step 3: add your dishes. Tap &ldquo;Add dish&rdquo; and snap a photo with your phone.
        </p>
      )}
      {saved && <p role="status" className="rounded-2xl bg-sukuma-100 px-4 py-3 font-semibold text-sukuma">Dish saved.</p>}

      {items.length === 0 ? (
        <div className="rounded-4xl bg-sand p-8 text-center">
          <p className="text-xl font-bold">No dishes yet</p>
          <p className="mt-1 text-cocoa-700">Add the food you cook most. Start with 3–5 dishes.</p>
          <Link href="/vendor/menu/new" className={buttonClass("primary", "lg", "mt-5")}>
            Add your first dish
          </Link>
        </div>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {items.map((i) => (
            <li key={i.id} className={`flex gap-3 rounded-3xl bg-sand p-3 ${i.available ? "" : "opacity-75"}`}>
              <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-sand-deep">
                <Image src={i.image.src} alt="" fill sizes="80px" className={`object-cover ${i.available ? "" : "grayscale"}`} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-extrabold leading-tight">{i.name}</p>
                  <p className="shrink-0 font-extrabold text-ember">{formatKES(i.price)}</p>
                </div>
                <p className="text-sm text-cocoa-500">
                  {categories.find((c) => c.id === i.category)?.name}
                  {i.featured && " · Popular"}
                  {!i.available && " · Sold out"}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <form action={toggleMenuItem}>
                    <input type="hidden" name="id" value={i.id} />
                    <input type="hidden" name="field" value="available" />
                    <input type="hidden" name="value" value={String(!i.available)} />
                    <button type="submit" className={buttonClass(i.available ? "outline" : "whatsapp", "sm")} aria-label={`${i.available ? "Mark sold out" : "Mark available"}: ${i.name}`}>
                      {i.available ? "Sold out" : "Back on"}
                    </button>
                  </form>
                  <Link href={`/vendor/menu/${i.id}`} className={buttonClass("ghost", "sm")} aria-label={`Edit ${i.name}`}>
                    Edit
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
