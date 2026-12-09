import Image from "next/image";
import { formatKES, formatTime } from "@/lib/format";
import { isOpenNow, todayIndex } from "@/lib/hours";
import { whatsappLink } from "@/lib/ordering/whatsapp";
import { buttonClass } from "@/components/ui/button";
import { ClockIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { Sparkle, Steam } from "@/components/art/Art";
import { ShareButton } from "./ShareButton";
import type { Vendor } from "@/types/domain";

export function VendorHero({ vendor: v, url, demo }: { vendor: Vendor; url: string; demo: boolean }) {
  const open = isOpenNow(v.hours, v.isOpen);
  const today = v.hours[todayIndex()];
  const d = v.delivery;
  return (
    <section aria-labelledby="vendor-heading" className="relative isolate overflow-hidden">
      <div className="container-page grid items-center gap-8 pb-10 pt-8 sm:pt-12 lg:grid-cols-[1.1fr_0.9fr] lg:pb-14">
        <div className="relative z-10">
          <p className="flex flex-wrap items-center gap-2 text-sm font-bold">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 ${open ? "bg-sukuma text-cream" : "bg-cocoa text-cream"}`}>
              <span aria-hidden className={`size-2 rounded-full ${open ? "bg-maize" : "bg-cream/60"}`} />
              {open ? "Open now" : "Closed now"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sand px-3 py-1.5 text-cocoa-700">
              <ClockIcon className="size-4" />
              Today: {today && !today.closed ? `${formatTime(today.open)} – ${formatTime(today.close)}` : "closed"}
            </span>
            {demo && <span className="rounded-full bg-maize px-3 py-1.5 uppercase tracking-wide">Demo</span>}
          </p>
          <h1 id="vendor-heading" className="display mt-5 text-[clamp(2.6rem,9vw,6rem)] text-ember">
            {v.name}
          </h1>
          {v.tagline && <p className="mt-3 text-xl font-bold text-cocoa sm:text-2xl">{v.tagline}</p>}
          <p className="mt-3 flex items-center gap-1.5 text-lg text-cocoa-700">
            <PinIcon className="size-5 shrink-0 text-ember" />
            {[v.address, v.town, v.county].filter(Boolean).join(", ")}
          </p>
          {v.description && <p className="mt-4 max-w-xl text-lg leading-relaxed text-cocoa-700">{v.description}</p>}

          <ul className="mt-6 flex flex-wrap gap-2 text-sm font-bold">
            {d.offersDelivery && (
              <li className="rounded-full bg-sand px-3 py-1.5">
                Delivery up to {d.radiusKm} km · from {formatKES(d.baseFee)}
              </li>
            )}
            {d.offersPickup && <li className="rounded-full bg-sand px-3 py-1.5">Pick-up</li>}
            {d.minOrder > 0 && <li className="rounded-full bg-sand px-3 py-1.5">Min. order {formatKES(d.minOrder)}</li>}
          </ul>

          <div className="mt-7 flex flex-col gap-3 min-[430px]:flex-row min-[430px]:flex-wrap">
            <a href="#menu" className={buttonClass("primary", "lg")}>
              See the menu
            </a>
            <a href={whatsappLink(v.whatsapp, `Hello ${v.name}, I'd like to order.`)} target="_blank" rel="noopener noreferrer" className={buttonClass("outline", "lg")}>
              <WhatsAppIcon className="size-5" />
              Chat
              <span className="sr-only">(opens WhatsApp)</span>
            </a>
            <ShareButton url={url} title={v.name} />
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[24rem] sm:max-w-[28rem] lg:max-w-none">
          <div aria-hidden className="absolute inset-[6%] rounded-full bg-ember" />
          <Steam className="absolute left-[36%] top-[-1%] h-[14%] w-[28%]" />
          <Sparkle className="twinkle absolute right-[10%] top-[6%] w-[7%] text-maize" />
          <div className="plate-in absolute inset-[12%] overflow-hidden rounded-full shadow-2xl shadow-cocoa/40 ring-8 ring-cream">
            <Image
              src={v.coverImage || "/images/kachumbari.webp"}
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 22rem, 64vw"
              className={`object-cover ${open ? "" : "grayscale-[50%]"}`}
              quality={60}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
