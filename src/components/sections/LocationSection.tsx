import Image from "next/image";
import Link from "next/link";
import { formatKES, formatTime } from "@/lib/format";
import { directionsLink } from "@/lib/geo";
import { WEEKDAYS, todayIndex } from "@/lib/hours";
import { toLocalDisplay, whatsappLink } from "@/lib/ordering/whatsapp";
import { buttonClass } from "@/components/ui/button";
import { ClockIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { Chilli, Sparkle, Sunburst } from "@/components/art/Art";
import type { DayHours, Vendor } from "@/types/domain";

export function OpeningHoursList({ hours, tone = "light" }: { hours: DayHours[]; tone?: "light" | "dark" }) {
  const today = todayIndex();
  // Monday-first reads more naturally
  const order = [1, 2, 3, 4, 5, 6, 0];
  return (
    <dl className="space-y-2">
      {order.map((i) => {
        const h = hours[i]!;
        return (
          <div
            key={i}
            className={`flex justify-between gap-4 border-b border-dashed pb-2 ${tone === "dark" ? "border-cream/25" : "border-cocoa/20"} ${i === today ? "font-extrabold" : ""}`}
          >
            <dt>
              {WEEKDAYS[i]}
              {i === today && <span className="ml-2 text-xs font-bold uppercase tracking-wide opacity-80">(today)</span>}
            </dt>
            <dd className="tabular-nums">{h.closed ? "Closed" : `${formatTime(h.open)} – ${formatTime(h.close)}`}</dd>
          </div>
        );
      })}
    </dl>
  );
}

/** Where to find a kibandaski, when it's open and how delivery works. */
export function VendorInfo({ vendor: v }: { vendor: Vendor }) {
  const d = v.delivery;
  return (
    <section id="info" aria-labelledby="info-heading" className="container-page py-12 sm:py-16">
      <h2 id="info-heading" className="display text-[clamp(2.4rem,7vw,4.5rem)] text-ember">
        Find {v.name}
      </h2>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="on-dark flex flex-col gap-6 rounded-5xl bg-cocoa p-6 text-cream sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-maize">
                <PinIcon className="size-5" /> Location
              </h3>
              <address className="mt-2 text-lg not-italic text-cream/90">
                {[v.address, v.town, v.county].filter(Boolean).join(", ")}
              </address>
              <a href={directionsLink(v.lat, v.lng)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline-light", "sm", "mt-3")}>
                Get directions
              </a>
            </div>
            <div>
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-maize">
                <PhoneIcon className="size-5" /> Contact
              </h3>
              <a href={`tel:+${v.whatsapp}`} className="mt-2 inline-flex min-h-11 items-center text-xl font-extrabold underline decoration-maize decoration-2 underline-offset-4">
                {toLocalDisplay(v.whatsapp)}
              </a>
              <a
                href={whatsappLink(v.whatsapp, `Hello ${v.name}, I have a question.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 flex min-h-11 items-center gap-2 font-semibold text-cream/90 hover:text-maize"
              >
                <WhatsAppIcon className="size-5" /> Chat on WhatsApp
              </a>
            </div>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-maize">
              <ClockIcon className="size-5" /> Opening hours (Kenyan time)
            </h3>
            <div className="mt-3">
              <OpeningHoursList hours={v.hours} tone="dark" />
            </div>
          </div>
        </div>

        <div className="rounded-5xl bg-sand p-6 sm:p-8">
          <h3 className="display text-3xl text-cocoa">Delivery &amp; pick-up</h3>
          <ul className="mt-4 space-y-3 text-lg">
            <li className="flex gap-3">
              <span aria-hidden className={`mt-1 grid size-6 shrink-0 place-items-center rounded-full text-sm font-black ${d.offersDelivery ? "bg-sukuma text-cream" : "bg-cocoa/15"}`}>
                {d.offersDelivery ? "✓" : "–"}
              </span>
              <span>
                {d.offersDelivery ? (
                  <>
                    <strong>Delivers up to {d.radiusKm} km.</strong> {formatKES(d.baseFee)} + {formatKES(d.feePerKm)} per km
                    (e.g. 2 km = {formatKES(d.baseFee + 2 * d.feePerKm)}).
                  </>
                ) : (
                  "No delivery. Pick-up only."
                )}
              </span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className={`mt-1 grid size-6 shrink-0 place-items-center rounded-full text-sm font-black ${d.offersPickup ? "bg-sukuma text-cream" : "bg-cocoa/15"}`}>
                {d.offersPickup ? "✓" : "–"}
              </span>
              <span>{d.offersPickup ? "Pick-up from the kibanda, free." : "No pick-up. Delivery only."}</span>
            </li>
            {d.minOrder > 0 && (
              <li className="flex gap-3">
                <span aria-hidden className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-maize text-sm font-black">!</span>
                <span>Minimum order {formatKES(d.minOrder)}.</span>
              </li>
            )}
          </ul>
          <p className="mt-6 text-cocoa-700">
            Pin your location at checkout to see the exact delivery fee before you order. You pay {v.name} directly
            (cash or M-Pesa, as you agree on WhatsApp).
          </p>
        </div>
      </div>
    </section>
  );
}

export function CtaBanner({
  heading = "Hungry? Tuko ready.",
  body = "Find a kibandaski near you and order on WhatsApp in a minute.",
  cta = { label: "Find food near me", href: "/#near-me" },
  secondary = { label: "List your kibandaski", href: "/vendor/login?mode=signup" },
}: {
  heading?: string;
  body?: string;
  cta?: { label: string; href: string };
  secondary?: { label: string; href: string } | null;
}) {
  return (
    <section aria-labelledby="cta-heading" className="container-page pt-16 sm:pt-24">
      <div className="reveal relative isolate overflow-hidden rounded-5xl bg-maize px-5 py-14 text-center sm:px-10 sm:py-20">
        <Sunburst className="absolute left-1/2 top-1/2 -z-20 size-[60rem] -translate-x-1/2 -translate-y-1/2 text-maize-300/45" />
        <Chilli className="sway absolute bottom-6 left-6 w-12 sm:hidden" />
        <Sparkle className="twinkle absolute right-[22%] top-8 size-7 text-ember" />
        <Sparkle className="twinkle delay-2 absolute bottom-10 left-[24%] size-5 text-cocoa" />
        <div aria-hidden className="bob absolute -left-10 top-6 -z-10 hidden size-40 overflow-hidden rounded-full ring-8 ring-maize-300 sm:block lg:left-8 lg:size-52">
          <Image src="/images/samosa.webp" alt="" fill sizes="13rem" className="object-cover" quality={70} />
        </div>
        <div aria-hidden className="bob delay-2 absolute -bottom-10 -right-10 -z-10 hidden size-44 overflow-hidden rounded-full ring-8 ring-maize-300 sm:block lg:right-8 lg:size-56">
          <Image src="/images/chicken-chips.webp" alt="" fill sizes="14rem" className="object-cover" quality={70} />
        </div>
        <h2 id="cta-heading" className="display mx-auto max-w-[12ch] text-[clamp(2.8rem,9vw,6rem)] text-ember-700">
          {heading}
        </h2>
        <p className="mx-auto mt-4 max-w-md text-lg font-medium text-cocoa">{body}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 min-[430px]:flex-row">
          <Link href={cta.href} className={buttonClass("ember", "lg")}>
            {cta.label}
          </Link>
          {secondary && (
            <Link href={secondary.href} className={buttonClass("outline", "lg")}>
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
