import Image from "next/image";
import Link from "next/link";
import { counties } from "@/data/counties";
import { buttonClass } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { CheckIcon } from "@/components/ui/Icons";
import { CircleText, KitengeBand, Leaf, Sparkle, Squiggle, Sunburst, Wave } from "@/components/art/Art";

const STEPS = [
  { n: "1", title: "Find a kibanda", text: "Use your location or pick your county. See who's open and how far they are." },
  { n: "2", title: "Pick your food", text: "Real menus with prices in KES. Add what you want and see the delivery fee." },
  { n: "3", title: "Send on WhatsApp", text: "Your order goes straight to the kibandaski. They confirm and cook. Pay them directly." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="bg-doodles bg-sand py-16 sm:py-24">
      <div className="container-page">
        <Eyebrow className="text-sukuma">Rahisi tu</Eyebrow>
        <h2 id="how-heading" className="display mt-3 text-[clamp(2.4rem,7vw,4.5rem)] text-ember">
          Order in three steps
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.n} className={`reveal relative rounded-4xl bg-cream p-6 shadow-[0_6px_0_0_var(--color-cocoa)] sm:p-7 ${i === 1 ? "md:translate-y-6" : ""}`}>
              <span aria-hidden className="display grid size-14 place-items-center rounded-full bg-maize text-3xl text-cocoa">
                {s.n}
              </span>
              <h3 className="mt-4 text-2xl font-extrabold">{s.title}</h3>
              <p className="mt-2 text-lg text-cocoa-700">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const PERKS = [
  "Your own page and link to share on WhatsApp status",
  "Menu with photos and prices you change any time",
  "Customers near you find you by location",
  "Set your own delivery area and fee per km",
  "Orders list on your phone: accept, cook, deliver",
  "Open/closed switch for busy days",
];

export function ForVendors() {
  return (
    <section aria-labelledby="vendors-heading" className="on-dark relative isolate overflow-hidden bg-cocoa py-20 text-cream sm:py-28">
      <Wave flip className="absolute inset-x-0 top-0 z-10 text-cream" />
      <Wave className="absolute inset-x-0 bottom-0 z-10 text-cream" />
      <div className="container-page">
        <div className="relative isolate overflow-hidden rounded-5xl bg-ember p-6 pt-10 sm:p-10 sm:pt-14 lg:p-14">
          <KitengeBand className="absolute inset-x-0 top-0" />
          <Sunburst className="absolute -right-40 -top-40 -z-10 size-[34rem] text-ember-700/60" />
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Eyebrow className="text-maize">For kibandaski owners</Eyebrow>
              <h2 id="vendors-heading" className="display mt-3 text-[clamp(2.4rem,7vw,5rem)]">
                Your kibanda,
                <br />
                <span className="text-maize">online today.</span>
              </h2>
              <p className="mt-4 max-w-lg text-lg text-cream/90">
                Sign up, add your menu from your phone, pin your location, and start getting orders on WhatsApp from
                people around you. No app for your customers to install.
              </p>
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {PERKS.map((p) => (
                  <li key={p} className="flex gap-2">
                    <CheckIcon className="mt-0.5 size-5 shrink-0 text-maize" />
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col gap-3 min-[430px]:flex-row">
                <Link href="/vendor/login?mode=signup" className={buttonClass("primary", "lg")}>
                  List your kibandaski
                </Link>
                <Link href="/vendor" className={buttonClass("outline-light", "lg")}>
                  Vendor login
                </Link>
              </div>
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-sm">
              <div className="absolute inset-[8%] overflow-hidden rounded-full ring-8 ring-maize">
                <Image src="/images/chapati-making.webp" alt="A cook rolling chapati dough by hand" fill sizes="(min-width: 1024px) 24rem, 80vw" className="object-cover" quality={70} />
              </div>
              <CircleText
                text="SELL MORE ✺ GET FOUND ✺ ORDERS ON WHATSAPP ✺ "
                className="pop-in absolute -bottom-2 -right-2 grid size-32 rounded-full bg-maize text-cocoa sm:size-36"
                ringClass="fill-cocoa"
                radius={70}
                fontSize={20}
              >
                <span className="display text-2xl">KES</span>
              </CircleText>
              <Leaf className="bob absolute -left-2 top-4 w-14" />
              <Sparkle className="twinkle absolute right-6 top-0 size-7 text-maize" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CountyGrid() {
  return (
    <section id="counties" aria-labelledby="counties-heading" className="container-page py-16 sm:py-24">
      <div className="relative">
        <Squiggle className="absolute -top-6 left-0 w-24 text-maize" />
        <h2 id="counties-heading" className="display text-[clamp(2.4rem,7vw,4.5rem)] text-ember">
          Kibandaskis in every county
        </h2>
      </div>
      <p className="mt-3 max-w-xl text-lg text-cocoa-700">From Mombasa to Mandera, Kisumu to Kitui. Pick a county to see who&apos;s cooking.</p>
      <ul className="mt-8 flex flex-wrap gap-2">
        {counties.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/county/${c.slug}`}
              className="inline-flex min-h-11 items-center rounded-full bg-sand px-4 font-semibold transition-colors hover:bg-cocoa hover:text-cream"
            >
              {c.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
