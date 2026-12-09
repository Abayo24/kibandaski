import type { Metadata } from "next";
import Link from "next/link";
import { support } from "@/config/site";
import { whatsappLink } from "@/lib/ordering/whatsapp";
import { buttonClass } from "@/components/ui/button";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { Sparkle } from "@/components/art/Art";

export const metadata: Metadata = {
  title: "Contact & Help",
  description: `Get help with Kibandaski: listing your kibandaski, vendor login, or a problem with an order. WhatsApp ${support.phoneDisplay}.`,
  alternates: { canonical: "/contact" },
};

const FAQ = [
  { q: "Where is my order?", a: "Orders go straight to the kibandaski you chose. Reply in your WhatsApp chat with them, or call the number on their page." },
  { q: "How do I pay?", a: "You pay the kibandaski directly (cash or M-Pesa), as you agree with them on WhatsApp. Kibandaski never takes your money." },
  { q: "How do I list my kibandaski?", a: "Tap “List your kibandaski”, create an account, add your details and menu. We check new listings before they go live." },
  { q: "I forgot my vendor password", a: "On the vendor login page, choose “Forgot password” and we'll email you a reset link." },
];

export default function ContactPage() {
  return (
    <section aria-labelledby="contact-heading" className="container-page py-12 sm:py-16">
      <Eyebrow className="text-sukuma">Tuko hapa</Eyebrow>
      <h1 id="contact-heading" className="display mt-3 text-[clamp(2.6rem,9vw,5.5rem)] text-ember">
        Contact &amp; help
      </h1>
      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="on-dark relative overflow-hidden rounded-5xl bg-cocoa p-6 text-cream sm:p-8">
          <Sparkle className="twinkle absolute right-6 top-6 size-7 text-maize" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-maize">Kibandaski support</h2>
          <p className="mt-3 text-lg text-cream/90">For listings, vendor accounts and problems with the site. For food orders, contact the kibandaski directly.</p>
          <a href={`tel:+${support.whatsapp}`} className="mt-5 flex min-h-11 items-center gap-2 text-2xl font-extrabold underline decoration-maize decoration-2 underline-offset-4">
            <PhoneIcon className="size-6" /> {support.phoneDisplay}
          </a>
          <a href={whatsappLink(support.whatsapp, "Hello Kibandaski, I need help.")} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "lg", "mt-6 w-full")}>
            <WhatsAppIcon className="size-6" />
            WhatsApp support
            <span className="sr-only">(opens WhatsApp)</span>
          </a>
          <Link href="/vendor/login?mode=signup" className={buttonClass("outline-light", "md", "mt-3 w-full")}>
            List your kibandaski
          </Link>
        </div>
        <div className="rounded-5xl bg-sand p-6 sm:p-8">
          <h2 className="display text-3xl">Common questions</h2>
          <dl className="mt-5 space-y-5">
            {FAQ.map((f) => (
              <div key={f.q}>
                <dt className="text-lg font-extrabold">{f.q}</dt>
                <dd className="mt-1 text-cocoa-700">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
