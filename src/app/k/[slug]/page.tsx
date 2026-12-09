import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CartProvider, type CatalogItem } from "@/components/cart/CartProvider";
import { CartMount } from "@/components/cart/CartMount";
import { MobileCartBar } from "@/components/cart/MobileCartBar";
import { VendorHero } from "@/components/market/VendorHero";
import { FeaturedSection } from "@/components/sections/FeaturedSection";
import { MenuSection } from "@/components/sections/MenuSection";
import { CtaBanner, VendorInfo } from "@/components/sections/LocationSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/config/site";
import { getVendorPage, isDemoMode } from "@/lib/data/marketplace";
import { isOpenNow } from "@/lib/hours";
import { vendorJsonLd } from "@/lib/seo/jsonld";

// Rebuilt at most once a minute (and immediately when a vendor saves changes).
export const revalidate = 60;

// Pages are built on first visit and then cached (ISR) rather than at deploy time.
export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const page = await getVendorPage(slug);
  if (!page) return { title: "Kibandaski not found", robots: { index: false } };
  const { vendor: v } = page;
  const description = `${v.name} in ${v.town}, ${v.county}. ${v.tagline || "Kenyan food"}. See the menu and prices, then order on WhatsApp${v.delivery.offersDelivery ? " for delivery or pick-up" : ""}.`;
  return {
    title: `${v.name}: ${v.town}, ${v.county}`,
    description,
    alternates: { canonical: `/k/${v.slug}` },
    openGraph: {
      title: `${v.name} | ${site.name}`,
      description,
      url: `/k/${v.slug}`,
      ...(v.coverImage && { images: [{ url: v.coverImage }] }),
    },
  };
}

export default async function VendorPage({ params }: Params) {
  const { slug } = await params;
  const page = await getVendorPage(slug);
  if (!page) notFound();
  const { vendor, items } = page;

  const catalog: CatalogItem[] = items.map(({ id, name, price, image, available, category, description }) => ({
    id, name, price, image, available, category, description,
  }));
  const cartVendor = {
    slug: vendor.slug,
    name: vendor.name,
    lat: vendor.lat,
    lng: vendor.lng,
    delivery: vendor.delivery,
    whatsapp: vendor.whatsapp,
    openNow: isOpenNow(vendor.hours, vendor.isOpen),
  };

  return (
    <CartProvider vendor={cartVendor} catalog={catalog}>
      <JsonLd data={vendorJsonLd(vendor, items)} />
      <VendorHero vendor={vendor} url={`${site.url}/k/${vendor.slug}`} demo={isDemoMode} />
      <MenuSection items={items} vendorName={vendor.name} />
      <FeaturedSection items={items} />
      <VendorInfo vendor={vendor} />
      <CtaBanner
        heading="Hungry for something else?"
        body="There are more kibandaskis near you. Find one that's open right now."
        cta={{ label: "Find more near me", href: "/#near-me" }}
        secondary={null}
      />
      <MobileCartBar />
      <CartMount />
    </CartProvider>
  );
}
