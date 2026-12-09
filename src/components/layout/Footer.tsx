import Link from "next/link";
import { site, support } from "@/config/site";
import { whatsappLink } from "@/lib/ordering/whatsapp";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/button";
import { PhoneIcon, WhatsAppIcon, socialIcons } from "@/components/ui/Icons";
import { KitengeBand } from "@/components/art/Art";

const POPULAR_COUNTIES = [
  { name: "Nairobi", slug: "nairobi" },
  { name: "Mombasa", slug: "mombasa" },
  { name: "Kisumu", slug: "kisumu" },
  { name: "Nakuru", slug: "nakuru" },
  { name: "Uasin Gishu (Eldoret)", slug: "uasin-gishu" },
  { name: "Kiambu", slug: "kiambu" },
];

export function Footer() {
  const year = new Date().getFullYear();
  const link = "inline-flex min-h-11 items-center font-semibold hover:text-maize hover:underline underline-offset-4";
  return (
    <footer className="on-dark relative mt-16 overflow-hidden bg-cocoa pb-28 pt-14 text-cream sm:mt-24 md:pb-10">
      <KitengeBand className="absolute inset-x-0 top-0" />
      <div className="container-page">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_0.9fr_0.9fr_1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-sm text-cream/85">{site.shortDescription}</p>
            <Link href="/#near-me" className={buttonClass("primary", "md", "mt-6")}>
              Find food near me
            </Link>
            <ul className="mt-6 flex gap-2" aria-label="Social media">
              {site.social.map((s) => {
                const Icon = socialIcons[s.name];
                return (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="grid size-11 place-items-center rounded-full bg-cream/10 transition-colors hover:bg-maize hover:text-cocoa"
                      aria-label={`${site.name} on ${s.name}`}
                    >
                      {Icon && <Icon className="size-5" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label="Popular counties">
            <h2 className="text-sm font-bold uppercase tracking-widest text-maize">Popular counties</h2>
            <ul className="mt-4 space-y-1">
              {POPULAR_COUNTIES.map((c) => (
                <li key={c.slug}>
                  <Link href={`/county/${c.slug}`} className={link}>
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#counties" className={link}>
                  All 47 counties →
                </Link>
              </li>
            </ul>
          </nav>

          <nav aria-label="Footer">
            <h2 className="text-sm font-bold uppercase tracking-widest text-maize">Kibandaski</h2>
            <ul className="mt-4 space-y-1">
              <li><Link href="/about" className={link}>How it works</Link></li>
              <li><Link href="/vendor/login?mode=signup" className={link}>List your kibandaski</Link></li>
              <li><Link href="/vendor" className={link}>Vendor login</Link></li>
              <li><Link href="/my-orders" className={link}>My recent orders</Link></li>
              <li><Link href="/contact" className={link}>Contact</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-widest text-maize">Need help?</h2>
            <ul className="mt-4 space-y-2">
              <li>
                <a href={whatsappLink(support.whatsapp, "Hello Kibandaski, I need help.")} target="_blank" rel="noopener noreferrer" className={`${link} gap-2`}>
                  <WhatsAppIcon className="size-5" /> WhatsApp support
                </a>
              </li>
              <li>
                <a href={`tel:+${support.whatsapp}`} className={`${link} gap-2`}>
                  <PhoneIcon className="size-5" /> {support.phoneDisplay}
                </a>
              </li>
              <li className="text-cream/80">Orders go straight to each kibandaski. We help with listings and problems.</li>
            </ul>
          </div>
        </div>

        <p aria-hidden className="display pointer-events-none mt-12 select-none whitespace-nowrap text-center text-[14vw] leading-[0.8] text-maize/10 min-[1440px]:text-[12.5rem]">
          Kibandaski
        </p>
        <div className="mt-8 flex flex-col gap-2 border-t border-cream/15 pt-6 text-sm text-cream/75 sm:flex-row sm:justify-between">
          <p>
            © {year} {site.name}. All rights reserved. <Link href="/privacy" className="underline underline-offset-2 hover:text-maize">Privacy</Link>
            {" · "}
            <Link href="/terms" className="underline underline-offset-2 hover:text-maize">Terms</Link>
          </p>
          <p>Chakula cha kibandaski, karibu na wewe.</p>
        </div>
      </div>
    </footer>
  );
}
