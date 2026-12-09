import type { Metadata } from "next";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { support } from "@/config/site";
import { whatsappLink } from "@/lib/ordering/whatsapp";
import { buttonClass } from "@/components/ui/button";

// Always rendered per request (it depends on who is signed in).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Vendor dashboard", template: "%s | Kibandaski vendor" },
  robots: { index: false, follow: false },
};

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured) {
    return (
      <section className="container-page max-w-2xl py-16">
        <h1 className="display text-5xl text-ember">Vendor accounts are coming soon</h1>
        <p className="mt-4 text-lg text-cocoa-700">
          The site is running on demo data, so kibandaski owners can&apos;t sign up yet. Want to be among the first listed?
          Message us and we&apos;ll set you up.
        </p>
        <a href={whatsappLink(support.whatsapp, "Hello Kibandaski, I'd like to list my kibandaski.")} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "lg", "mt-6")}>
          Message us on WhatsApp
        </a>
        <details className="mt-10 rounded-3xl bg-sand p-5 text-cocoa-700">
          <summary className="cursor-pointer font-bold text-cocoa">For the site owner: how to switch this on</summary>
          <ol className="mt-3 list-decimal space-y-1 pl-5">
            <li>Create a free project at supabase.com.</li>
            <li>Run <code>supabase/migrations/0001_marketplace.sql</code> in the Supabase SQL editor.</li>
            <li>Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in Vercel, then redeploy.</li>
          </ol>
          <p className="mt-2">Full steps are in the README.</p>
        </details>
      </section>
    );
  }
  return <div className="container-page py-8 sm:py-10">{children}</div>;
}
