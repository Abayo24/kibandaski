import type { Metadata } from "next";
import Link from "next/link";
import { setVendorStatus } from "@/app/vendor/actions";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { toVendor } from "@/lib/data/mappers";
import { mapsLink } from "@/lib/geo";
import { toLocalDisplay, whatsappLink } from "@/lib/ordering/whatsapp";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { requireAdmin } from "@/lib/vendor/session";
import type { VendorStatus } from "@/types/domain";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const TABS: { status: VendorStatus; label: string }[] = [
  { status: "pending", label: "Waiting for approval" },
  { status: "approved", label: "Live" },
  { status: "suspended", label: "Suspended" },
];

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  if (!isSupabaseConfigured) return <p className="container-page py-16 text-lg">Admin needs Supabase. See the README.</p>;
  const { status: s, q } = await searchParams;
  const status = (TABS.some((t) => t.status === s) ? s : "pending") as VendorStatus;
  const { sb } = await requireAdmin();

  let query = sb.from("vendors").select("*").eq("status", status).order("created_at", { ascending: false }).limit(200);
  const search = q?.trim().slice(0, 50).replace(/[%_,()]/g, " ");
  if (search) query = query.or(`name.ilike.%${search}%,town.ilike.%${search}%,county.ilike.%${search}%`);
  const [{ data }, ...counts] = await Promise.all([
    query,
    ...TABS.map((t) => sb.from("vendors").select("id", { count: "exact", head: true }).eq("status", t.status)),
  ]);
  const vendors = (data ?? []).map(toVendor);

  return (
    <div className="container-page space-y-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="display text-[clamp(2.4rem,7vw,4rem)] text-ember">Admin</h1>
        <Link href="/vendor" className="font-semibold underline underline-offset-2">My dashboard</Link>
      </div>
      <nav aria-label="Vendor status" className="flex flex-wrap gap-2">
        {TABS.map((t, i) => (
          <Link
            key={t.status}
            href={`/admin?status=${t.status}`}
            aria-current={status === t.status ? "page" : undefined}
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-cocoa px-4 font-bold aria-[current=page]:bg-cocoa aria-[current=page]:text-cream"
          >
            {t.label}
            <span className="rounded-full bg-maize px-2 text-sm text-cocoa">{counts[i]?.count ?? 0}</span>
          </Link>
        ))}
      </nav>
      <form className="flex max-w-md gap-2" role="search">
        <input type="hidden" name="status" value={status} />
        <label htmlFor="q" className="sr-only">Search kibandaskis</label>
        <input id="q" name="q" defaultValue={q} placeholder="Search name, town or county" className="min-h-12 flex-1 rounded-2xl border-2 border-sand-deep bg-white px-4" />
        <button className={buttonClass("primary", "md")}>Search</button>
      </form>

      {vendors.length === 0 ? (
        <p className="rounded-4xl bg-sand p-8 text-center text-lg">No kibandaskis here.</p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {vendors.map((v) => (
            <li key={v.id} className="rounded-4xl bg-sand p-5">
              <p className="text-xl font-extrabold">{v.name}</p>
              <p className="text-cocoa-700">
                {v.town}, {v.county} ·{" "}
                <a href={mapsLink(v.lat, v.lng)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  check pin
                </a>
              </p>
              <p className="text-sm text-cocoa-500">
                /k/{v.slug} · joined {new Date(v.createdAt).toLocaleDateString("en-KE")}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {status !== "approved" && (
                  <form action={setVendorStatus}>
                    <input type="hidden" name="id" value={v.id} />
                    <input type="hidden" name="status" value="approved" />
                    <button className={buttonClass("whatsapp", "sm")}>Approve</button>
                  </form>
                )}
                {status !== "suspended" && (
                  <form action={setVendorStatus}>
                    <input type="hidden" name="id" value={v.id} />
                    <input type="hidden" name="status" value="suspended" />
                    <button className={buttonClass("ember", "sm")}>Suspend</button>
                  </form>
                )}
                {status === "approved" && (
                  <Link href={`/k/${v.slug}`} className={buttonClass("outline", "sm")}>
                    View page
                  </Link>
                )}
                <a href={whatsappLink(v.whatsapp, `Hello ${v.name}, this is Kibandaski support.`)} target="_blank" rel="noopener noreferrer" className={buttonClass("ghost", "sm")}>
                  <WhatsAppIcon className="size-4" /> {toLocalDisplay(v.whatsapp)}
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
