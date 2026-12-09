import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/sections/LegalPage";
import { site, support } from "@/config/site";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The rules for using Kibandaski as a customer or a kibandaski owner.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Use" updated="9 December 2026">
      <p>
        These terms cover using {site.name}. By using the site, or listing a kibandaski on it, you agree to them.
      </p>

      <h2>What Kibandaski is</h2>
      <p>
        {site.name} is a directory and ordering tool. It helps customers find kibandaskis and send them orders on WhatsApp.
        <strong> We don&apos;t cook, sell or deliver food.</strong> When you order, your agreement for the food, delivery and
        payment is with the kibandaski. You pay them directly.
      </p>

      <h2>For customers</h2>
      <ul>
        <li>Give a real name and phone number, and only place orders you intend to collect or receive.</li>
        <li>Prices, delivery fees and opening hours are set by each kibandaski. The kibandaski confirms the final order and total with you on WhatsApp.</li>
        <li>For problems with food, delivery or payment, contact the kibandaski first. If that doesn&apos;t work, tell us and we&apos;ll look into it.</li>
      </ul>

      <h2>For kibandaski owners</h2>
      <ul>
        <li>You must be 18 or older and allowed to run your business, including any county business permit and food-handling requirements that apply to you.</li>
        <li>You&apos;re responsible for your food, its safety and quality, your prices, and your deliveries.</li>
        <li>Keep your menu, prices, hours, location and availability accurate. Mark dishes sold out when they run out.</li>
        <li>Only upload photos you took or have the right to use, and don&apos;t list anything illegal.</li>
        <li>Respond to orders you receive, and treat customers&apos; details as private: use them only for their order.</li>
        <li>We check new listings before they go live, and we may hide or suspend a listing that breaks these terms or gets repeated complaints.</li>
        <li>You can delete your account at any time in <Link href="/vendor/settings" className="underline underline-offset-2">Settings</Link>.</li>
      </ul>

      <h2>Using the site fairly</h2>
      <p>
        Don&apos;t misuse the site: no fake orders or listings, scraping, attempts to break security, or spam. We may block
        anyone who does.
      </p>

      <h2>Our responsibility</h2>
      <p>
        We work to keep the site running and the information on it accurate, but it&apos;s provided &ldquo;as is&rdquo;. As far
        as the law allows, {site.name} isn&apos;t responsible for the food, deliveries, payments or conduct of kibandaskis or
        customers. Nothing in these terms limits rights you have under Kenyan consumer law.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. We&apos;ll change the date at the top when we do. Continuing to use the site means you accept the update.</p>

      <h2>Contact</h2>
      <p>
        Questions: WhatsApp or call {support.phoneDisplay}. See also our <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}
