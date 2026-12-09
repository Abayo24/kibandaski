"use client";

import { useActionState, useEffect, useState } from "react";
import { saveVendor, type FormState } from "@/app/vendor/actions";
import { counties } from "@/data/counties";
import { formatKES } from "@/lib/format";
import { mapsLink } from "@/lib/geo";
import { DEFAULT_HOURS, WEEKDAYS } from "@/lib/hours";
import { toLocalDisplay } from "@/lib/ordering/whatsapp";
import { useGeolocation } from "@/lib/useGeolocation";
import { slugInput, slugify } from "@/lib/slug";
import { buttonClass } from "@/components/ui/button";
import { PinIcon } from "@/components/ui/Icons";
import { ImageUpload } from "./ImageUpload";
import { Field, FormMessage, SubmitButton, Toggle, described, inputCls } from "./ui";
import type { Vendor } from "@/types/domain";

const Section = ({ title, children, intro }: { title: string; intro?: string; children: React.ReactNode }) => (
  <fieldset className="space-y-4 rounded-4xl bg-sand p-5 sm:p-6">
    <legend className="sr-only">{title}</legend>
    <h2 aria-hidden className="display text-2xl text-ember sm:text-3xl">
      {title}
    </h2>
    {intro && <p className="-mt-2 text-cocoa-700">{intro}</p>}
    {children}
  </fieldset>
);

export function VendorForm({ vendor, siteUrl }: { vendor: Vendor | null; siteUrl: string }) {
  const [state, action] = useActionState<FormState, FormData>(saveVendor, {});
  const e = state.errors ?? {};
  const geo = useGeolocation();
  const [name, setName] = useState(vendor?.name ?? "");
  const [town, setTown] = useState(vendor?.town ?? "");
  const [slug, setSlug] = useState(vendor?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(vendor));
  const [coords, setCoords] = useState<{ lat: string; lng: string }>({
    lat: vendor ? String(vendor.lat) : "",
    lng: vendor ? String(vendor.lng) : "",
  });
  const [baseFee, setBaseFee] = useState(vendor?.delivery.baseFee ?? 50);
  const [perKm, setPerKm] = useState(vendor?.delivery.feePerKm ?? 20);
  const slugLocked = vendor?.status === "approved";
  const hours = vendor?.hours ?? DEFAULT_HOURS;

  const autoSlug = (n: string, t: string) => slugify([n, t].filter(Boolean).join(" "));
  // Only take a GPS fix the vendor asked for (not one remembered from browsing).
  const [wantPin, setWantPin] = useState(false);
  const useHere = () => {
    setWantPin(true);
    geo.locate();
  };
  useEffect(() => {
    if (wantPin && geo.status === "ok" && geo.position) {
      setCoords({ lat: geo.position.lat.toFixed(6), lng: geo.position.lng.toFixed(6) });
      setWantPin(false);
    }
  }, [wantPin, geo.status, geo.position]);
  const hasPin = coords.lat !== "" && coords.lng !== "";

  return (
    <form action={action} noValidate className="space-y-5">
      <Section title="Your kibandaski">
        <Field id="name" label="Name" error={e.name} hint="What customers call you, e.g. Mama Oliech's Kitchen">
          <input
            {...described("name", e.name)}
            required
            maxLength={80}
            value={name}
            onChange={(ev) => {
              setName(ev.target.value);
              if (!slugTouched) setSlug(autoSlug(ev.target.value, town));
            }}
            className={inputCls(e.name)}
          />
        </Field>
        <Field id="slug" label="Your link" error={e.slug} hint={slugLocked ? "Your link can't change after approval (people have shared it)." : "Lowercase letters, numbers and dashes."}>
          <div className="mt-1.5 flex items-center overflow-hidden rounded-2xl border-2 border-sand-deep bg-white focus-within:border-ember">
            <span className="hidden shrink-0 pl-4 text-cocoa-500 sm:inline">{siteUrl.replace(/^https?:\/\//, "")}/k/</span>
            <input
              {...described("slug", e.slug)}
              required
              readOnly={slugLocked}
              value={slug}
              onChange={(ev) => {
                setSlugTouched(true);
                setSlug(slugInput(ev.target.value));
              }}
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-base outline-none sm:pl-0"
            />
          </div>
        </Field>
        <Field id="tagline" label="Short tagline" optional error={e.tagline} hint="One line, e.g. Coastal pilau, just like home.">
          <input {...described("tagline", e.tagline)} maxLength={140} defaultValue={vendor?.tagline} className={inputCls(e.tagline)} />
        </Field>
        <Field id="description" label="About your kibandaski" optional error={e.description}>
          <textarea {...described("description", e.description)} rows={3} maxLength={600} defaultValue={vendor?.description} className={`${inputCls(e.description)} resize-y`} />
        </Field>
        <Field id="whatsapp" label="WhatsApp number for orders" error={e.whatsapp} hint="Orders arrive here. Use a number you check often.">
          <input
            {...described("whatsapp", e.whatsapp)}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={16}
            placeholder="0712 345 678"
            defaultValue={vendor ? toLocalDisplay(vendor.whatsapp) : ""}
            className={inputCls(e.whatsapp)}
          />
        </Field>
        {vendor ? (
          <ImageUpload vendorId={vendor.id} name="cover_image" defaultValue={vendor.coverImage ?? ""} label="Cover photo (your best dish)" />
        ) : (
          <>
            <input type="hidden" name="cover_image" value="" />
            <p className="text-sm text-cocoa-500">You can add a cover photo after you save.</p>
          </>
        )}
      </Section>

      <Section title="Location" intro="Customers near you find you by this pin. Set it while standing at your kibanda.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="county" label="County" error={e.county}>
            <select {...described("county", e.county)} required defaultValue={vendor?.county ?? ""} className={inputCls(e.county)}>
              <option value="" disabled>
                Choose…
              </option>
              {counties.map((c) => (
                <option key={c.slug} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field id="town" label="Town / area" error={e.town} hint="e.g. Kibera, Westlands, Nyali">
            <input
              {...described("town", e.town)}
              required
              maxLength={80}
              value={town}
              onChange={(ev) => {
                setTown(ev.target.value);
                if (!slugTouched) setSlug(autoSlug(name, ev.target.value));
              }}
              className={inputCls(e.town)}
            />
          </Field>
        </div>
        <Field id="address" label="Street or landmark" optional error={e.address} hint="e.g. Opposite Toi Market gate">
          <input {...described("address", e.address)} maxLength={160} defaultValue={vendor?.address} className={inputCls(e.address)} />
        </Field>
        <div className="rounded-2xl border-2 border-dashed border-sand-deep bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-bold">{hasPin ? "Location pin set ✓" : "No location pin yet"}</p>
            <button
              type="button"
              onClick={useHere}
              disabled={geo.status === "locating"}
              className={buttonClass("primary", "sm")}
            >
              <PinIcon className="size-4.5" />
              {geo.status === "locating" ? "Finding you…" : hasPin ? "Use where I am now" : "Use my current location"}
            </button>
          </div>
          {hasPin && (
            <p className="mt-2 text-sm text-cocoa-700">
              {Number(coords.lat).toFixed(5)}, {Number(coords.lng).toFixed(5)}{" "}
              <a href={mapsLink(Number(coords.lat), Number(coords.lng))} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">
                Check on map
              </a>
              {geo.position && geo.position.accuracy > 100 && ` · accurate to about ${Math.round(geo.position.accuracy)} m. Try again outside for a better pin.`}
            </p>
          )}
          {(geo.error || e.lat || e.lng) && (
            <p role="alert" className="mt-2 text-sm font-semibold text-ember">
              {geo.error ?? e.lat ?? e.lng}
            </p>
          )}
          <input type="hidden" name="lat" value={coords.lat} />
          <input type="hidden" name="lng" value={coords.lng} />
        </div>
      </Section>

      <Section title="Opening hours" intro="Kenyan time. Customers can only order while you're open.">
        {e.hours && (
          <p role="alert" className="text-sm font-semibold text-ember">
            {e.hours}
          </p>
        )}
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6, 0].map((i) => (
            <div key={i} className="grid grid-cols-[6.5rem_1fr_1fr] items-center gap-2 rounded-2xl bg-white p-2 sm:grid-cols-[8rem_9rem_9rem_auto]">
              <span className="pl-2 font-bold">{WEEKDAYS[i]}</span>
              <label className="sr-only" htmlFor={`h${i}o`}>{WEEKDAYS[i]} opens</label>
              <input id={`h${i}o`} type="time" name={`hours.${i}.open`} defaultValue={hours[i]?.open} className="min-h-11 rounded-xl border-2 border-sand-deep px-2" />
              <label className="sr-only" htmlFor={`h${i}c`}>{WEEKDAYS[i]} closes</label>
              <input id={`h${i}c`} type="time" name={`hours.${i}.close`} defaultValue={hours[i]?.close} className="min-h-11 rounded-xl border-2 border-sand-deep px-2" />
              <label className="col-span-3 flex min-h-11 items-center gap-2 pl-2 text-sm font-semibold sm:col-span-1">
                <input type="checkbox" name={`hours.${i}.closed`} defaultChecked={hours[i]?.closed} className="size-5 accent-[var(--color-ember)]" />
                Closed all day
              </label>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Delivery & pick-up">
        {e.offers_pickup && (
          <p role="alert" className="text-sm font-semibold text-ember">
            {e.offers_pickup}
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle name="offers_pickup" defaultChecked={vendor?.delivery.offersPickup ?? true} label="Pick-up" hint="Customers collect from you" />
          <Toggle name="offers_delivery" defaultChecked={vendor?.delivery.offersDelivery ?? false} label="Delivery" hint="Your own rider or boda" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="delivery_radius_km" label="Deliver up to (km)" error={e.delivery_radius_km}>
            <input {...described("delivery_radius_km", e.delivery_radius_km)} type="number" inputMode="decimal" min={0.5} max={50} step={0.5} defaultValue={vendor?.delivery.radiusKm ?? 3} className={inputCls(e.delivery_radius_km)} />
          </Field>
          <Field id="min_order" label="Minimum order (KES)" error={e.min_order}>
            <input {...described("min_order", e.min_order)} type="number" inputMode="numeric" min={0} defaultValue={vendor?.delivery.minOrder ?? 0} className={inputCls(e.min_order)} />
          </Field>
          <Field id="delivery_base_fee" label="Base delivery fee (KES)" error={e.delivery_base_fee}>
            <input {...described("delivery_base_fee", e.delivery_base_fee)} type="number" inputMode="numeric" min={0} value={baseFee} onChange={(ev) => setBaseFee(Number(ev.target.value))} className={inputCls(e.delivery_base_fee)} />
          </Field>
          <Field id="delivery_fee_per_km" label="Plus per km (KES)" error={e.delivery_fee_per_km}>
            <input {...described("delivery_fee_per_km", e.delivery_fee_per_km)} type="number" inputMode="numeric" min={0} value={perKm} onChange={(ev) => setPerKm(Number(ev.target.value))} className={inputCls(e.delivery_fee_per_km)} />
          </Field>
        </div>
        <p className="rounded-2xl bg-white px-4 py-3 text-cocoa-700">
          Example: a customer 1.4 km away pays <strong>{formatKES((baseFee || 0) + 2 * (perKm || 0))}</strong> delivery (distance rounds up to whole km).
        </p>
      </Section>

      <div className="sticky bottom-3 z-10 space-y-3 rounded-4xl bg-cream/95 p-3 shadow-lg backdrop-blur">
        <FormMessage state={state} />
        <SubmitButton className="w-full">{vendor ? "Save changes" : "Create my kibandaski"}</SubmitButton>
      </div>
    </form>
  );
}
