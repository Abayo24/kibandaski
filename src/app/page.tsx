import { Hero } from "@/components/sections/Hero";
import { NearbyFinder } from "@/components/market/NearbyFinder";
import { CountyGrid, ForVendors, HowItWorks } from "@/components/market/MarketSections";
import { CtaBanner } from "@/components/sections/LocationSection";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { findVendors, isDemoMode } from "@/lib/data/marketplace";

export const revalidate = 60;

export default async function HomePage() {
  const initial = await findVendors({ limit: 12 });
  return (
    <>
      <Hero />
      <section id="near-me" aria-labelledby="near-heading" className="container-page scroll-mt-24 py-16 sm:py-20">
        <Eyebrow className="text-sukuma">Karibu na wewe</Eyebrow>
        <h2 id="near-heading" className="display mt-3 text-[clamp(2.4rem,8vw,5rem)] text-ember">
          Kibandaskis near you
        </h2>
        <p className="mt-3 mb-8 max-w-xl text-lg text-cocoa-700">
          Share your location to see the closest kibandaskis and what delivery costs. Or pick your county. Your location
          is only used for this search and isn't saved.
        </p>
        <NearbyFinder initial={initial} demo={isDemoMode} />
      </section>
      <HowItWorks />
      <ForVendors />
      <CountyGrid />
      <CtaBanner />
    </>
  );
}
