import type { Metadata } from "next";
import { AboutSection } from "@/components/sections/AboutSection";
import { ForVendors, HowItWorks } from "@/components/market/MarketSections";
import { CtaBanner } from "@/components/sections/LocationSection";

export const metadata: Metadata = {
  title: "About & How It Works",
  description:
    "Kibandaski helps you find kibandaskis near you anywhere in Kenya and order on WhatsApp, and helps kibandaski owners get online and take orders easily.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <AboutSection />
      <HowItWorks />
      <ForVendors />
      <CtaBanner />
    </>
  );
}
