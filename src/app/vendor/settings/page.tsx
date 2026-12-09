import type { Metadata } from "next";
import { VendorForm } from "@/components/vendor/VendorForm";
import { VendorNav } from "@/components/vendor/VendorNav";
import { DeleteAccount } from "@/components/vendor/DeleteAccount";
import { site } from "@/config/site";
import { requireVendor } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { vendor, isAdmin } = await requireVendor();
  return (
    <div className="space-y-6">
      <h1 className="display text-[clamp(2.4rem,7vw,4rem)] text-ember">Settings</h1>
      <VendorNav active="/vendor/settings" slug={vendor.status === "approved" ? vendor.slug : undefined} isAdmin={isAdmin} />
      <div className="max-w-3xl space-y-8">
        <VendorForm vendor={vendor} siteUrl={site.url} />
        <DeleteAccount />
      </div>
    </div>
  );
}
