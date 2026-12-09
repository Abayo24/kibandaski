import type { Metadata } from "next";
import Link from "next/link";
import { MenuItemForm } from "@/components/vendor/MenuItemForm";
import { requireVendor } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Add dish" };

export default async function NewItemPage() {
  const { vendor } = await requireVendor();
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/vendor/menu" className="font-semibold underline underline-offset-2">← Back to menu</Link>
      <h1 className="display mt-3 mb-6 text-[clamp(2.4rem,7vw,4rem)] text-ember">Add a dish</h1>
      <MenuItemForm vendorId={vendor.id} item={null} />
    </div>
  );
}
