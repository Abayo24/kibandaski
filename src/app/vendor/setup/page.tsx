import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VendorForm } from "@/components/vendor/VendorForm";
import { site } from "@/config/site";
import { requireUser } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Set up your kibandaski" };

export default async function SetupPage() {
  const { vendor } = await requireUser();
  if (vendor) redirect("/vendor/settings");
  return (
    <div className="mx-auto max-w-3xl">
      <p className="font-bold text-sukuma">Step 2 of 3</p>
      <h1 className="display mt-1 text-[clamp(2.4rem,7vw,4rem)] text-ember">Tell us about your kibandaski</h1>
      <p className="mt-3 mb-6 text-lg text-cocoa-700">You can change all of this later. Next you&apos;ll add your dishes.</p>
      <VendorForm vendor={null} siteUrl={site.url} />
    </div>
  );
}
