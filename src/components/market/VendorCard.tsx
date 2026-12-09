import Image from "next/image";
import Link from "next/link";
import { formatKES } from "@/lib/format";
import { formatDistance } from "@/lib/geo";
import { PinIcon } from "@/components/ui/Icons";
import type { VendorSummary } from "@/types/domain";

const FALLBACK = "/images/kachumbari.webp";

export function VendorCard({ vendor: v, demo = false }: { vendor: VendorSummary; demo?: boolean }) {
  const canDeliver =
    v.delivery.offersDelivery && (v.distanceKm === null || v.distanceKm <= v.delivery.radiusKm);
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-4xl bg-sand transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_12px_30px_-12px_rgb(43_22_12/0.35)]">
      <div className="relative aspect-[16/10] overflow-hidden bg-sand-deep">
        <Image
          src={v.coverImage || FALLBACK}
          alt=""
          fill
          sizes="(min-width: 1280px) 22rem, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className={`object-cover transition-transform duration-700 group-hover:scale-105 ${v.openNow ? "" : "grayscale-[60%]"}`}
          quality={70}
        />
        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-bold ${
            v.openNow ? "bg-sukuma text-cream" : "bg-cocoa text-cream"
          }`}
        >
          <span aria-hidden className={`size-2 rounded-full ${v.openNow ? "bg-maize" : "bg-cream/60"}`} />
          {v.openNow ? "Open now" : "Closed"}
        </span>
        {v.distanceKm !== null && (
          <span className="absolute right-3 top-3 rounded-full bg-cream px-3 py-1 text-sm font-extrabold text-cocoa">
            {formatDistance(v.distanceKm)}
          </span>
        )}
        {demo && (
          <span className="absolute bottom-3 left-3 rounded-full bg-maize px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-cocoa">
            Demo
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-xl font-extrabold leading-tight text-cocoa">
          <Link href={`/k/${v.slug}`} className="after:absolute after:inset-0 after:content-['']">
            {v.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-cocoa-700">
          <PinIcon className="size-4 shrink-0 text-ember" />
          {v.town}, {v.county}
        </p>
        {v.tagline && <p className="mt-2 line-clamp-2 text-sm text-cocoa-700">{v.tagline}</p>}
        <ul className="mt-auto flex flex-wrap gap-1.5 pt-4 text-sm font-bold">
          {v.minPrice !== null && <li className="rounded-full bg-cream px-3 py-1 text-ember">From {formatKES(v.minPrice)}</li>}
          {canDeliver ? (
            <li className="rounded-full bg-cream px-3 py-1">Delivers · from {formatKES(v.delivery.baseFee)}</li>
          ) : v.delivery.offersDelivery ? (
            <li className="rounded-full bg-cream px-3 py-1 text-cocoa-500">Too far to deliver</li>
          ) : null}
          {v.delivery.offersPickup && <li className="rounded-full bg-cream px-3 py-1">Pick-up</li>}
        </ul>
      </div>
    </article>
  );
}
