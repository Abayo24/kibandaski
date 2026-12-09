import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NearbyFinder } from "@/components/market/NearbyFinder";
import { CtaBanner } from "@/components/sections/LocationSection";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { counties, countyBySlug } from "@/data/counties";
import { findVendors, isDemoMode } from "@/lib/data/marketplace";

export const revalidate = 300;

export function generateStaticParams() {
  return counties.map((c) => ({ slug: c.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const county = countyBySlug((await params).slug);
  if (!county) return { title: "County not found" };
  return {
    title: `Kibandaskis in ${county.name} County: Order on WhatsApp`,
    description: `Find kibandaskis and Kenyan food in ${county.name} County. See menus, prices and delivery fees, then order on WhatsApp.`,
    alternates: { canonical: `/county/${county.slug}` },
  };
}

export default async function CountyPage({ params }: Params) {
  const county = countyBySlug((await params).slug);
  if (!county) notFound();
  const vendors = await findVendors({ county: county.name, limit: 60 });

  return (
    <>
      <section aria-labelledby="county-heading" className="container-page py-12 sm:py-16">
        <nav aria-label="Breadcrumb" className="text-sm font-semibold text-cocoa-500">
          <Link href="/" className="underline underline-offset-2 hover:text-ember">Home</Link>
          <span aria-hidden> / </span>
          <Link href="/#counties" className="underline underline-offset-2 hover:text-ember">Counties</Link>
          <span aria-hidden> / </span>
          <span aria-current="page">{county.name}</span>
        </nav>
        <Eyebrow className="mt-6 text-sukuma">{county.name} County</Eyebrow>
        <h1 id="county-heading" className="display mt-3 text-[clamp(2.6rem,9vw,6rem)] text-ember">
          Kibandaskis in {county.name}
        </h1>
        <p className="mt-3 mb-8 max-w-xl text-lg text-cocoa-700">
          {vendors.length > 0
            ? `${vendors.length} kibandaski${vendors.length === 1 ? "" : "s"} listed. Use your location to sort them by distance.`
            : `No kibandaskis listed in ${county.name} yet. Own one? List it today and be the first.`}
        </p>
        <NearbyFinder initial={vendors} demo={isDemoMode} initialCounty={county.name} />
      </section>
      <CtaBanner
        heading={`Cooking in ${county.name}?`}
        body="Put your kibandaski on the map. Customers near you will find you and order on WhatsApp."
        cta={{ label: "List your kibandaski", href: "/vendor/login?mode=signup" }}
        secondary={{ label: "Find food elsewhere", href: "/#near-me" }}
      />
    </>
  );
}
