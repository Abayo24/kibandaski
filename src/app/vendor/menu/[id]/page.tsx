import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteMenuItem } from "../../actions";
import { MenuItemForm } from "@/components/vendor/MenuItemForm";
import { buttonClass } from "@/components/ui/button";
import { toItem } from "@/lib/data/mappers";
import { requireVendor } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Edit dish" };

export default async function EditItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { sb, vendor } = await requireVendor();
  const { data } = await sb.from("menu_items").select("*").eq("id", id).eq("vendor_id", vendor.id).maybeSingle();
  if (!data) notFound();
  const item = toItem(data);
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/vendor/menu" className="font-semibold underline underline-offset-2">← Back to menu</Link>
      <h1 className="display mt-3 mb-6 text-[clamp(2.4rem,7vw,4rem)] text-ember">Edit {item.name}</h1>
      <MenuItemForm vendorId={vendor.id} item={item} />
      <details className="mt-6 rounded-3xl border-2 border-dashed border-ember/40 p-4">
        <summary className="cursor-pointer font-bold text-ember">Delete this dish</summary>
        <p className="mt-2 text-cocoa-700">This can&apos;t be undone. If it&apos;s just sold out today, use &ldquo;Sold out&rdquo; instead.</p>
        <form action={deleteMenuItem} className="mt-3">
          <input type="hidden" name="id" value={item.id} />
          <button type="submit" className={buttonClass("ember", "md")}>
            Delete {item.name}
          </button>
        </form>
      </details>
    </div>
  );
}
