"use client";

import { useEffect, useId, useRef, useState } from "react";
import { VendorCard } from "./VendorCard";
import { counties } from "@/data/counties";
import { useGeolocation } from "@/lib/useGeolocation";
import { PinIcon, SearchIcon } from "@/components/ui/Icons";
import { buttonClass } from "@/components/ui/button";
import type { VendorSummary } from "@/types/domain";

const RADII = [2, 5, 10, 25];

interface Props {
  initial: VendorSummary[];
  demo: boolean;
  initialCounty?: string;
}

/**
 * "Kibandaskis near you": GPS (on request), county picker or a search for
 * a food / place. Works without location for people who'd rather not share.
 */
export function NearbyFinder({ initial, demo, initialCounty = "" }: Props) {
  const geo = useGeolocation();
  const [county, setCounty] = useState(initialCounty);
  const [q, setQ] = useState("");
  const [radius, setRadius] = useState(5);
  const [results, setResults] = useState<VendorSummary[]>(initial);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const ids = { q: useId(), county: useId(), radius: useId() };
  const first = useRef(true);

  // Support links like /?q=pilau#near-me
  useEffect(() => {
    const q0 = new URLSearchParams(window.location.search).get("q");
    if (q0) setQ(q0.slice(0, 50));
  }, []);

  const usingGps = geo.status === "ok" && geo.position !== null && !county;

  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (!geo.position) return; // the server already rendered this list
    }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      const params = new URLSearchParams();
      if (usingGps) {
        params.set("lat", geo.position!.lat.toFixed(5));
        params.set("lng", geo.position!.lng.toFixed(5));
        params.set("radius", String(radius));
      }
      if (county) params.set("county", county);
      if (q.trim()) params.set("q", q.trim());
      setLoading(true);
      setFailed(false);
      try {
        const res = await fetch(`/api/vendors?${params}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error(String(res.status));
        setResults(((await res.json()) as { vendors: VendorSummary[] }).vendors);
      } catch (e) {
        if ((e as Error).name !== "AbortError") setFailed(true);
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, q ? 300 : 0);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [usingGps, geo.position?.lat, geo.position?.lng, radius, county, q]);

  const heading = usingGps
    ? `Within ${radius} km of you`
    : county
      ? `Kibandaskis in ${counties.find((c) => c.name === county)?.name ?? county}`
      : q.trim()
        ? "Search results"
        : "Across Kenya";

  return (
    <div>
      <div className="grid gap-3 rounded-4xl bg-cocoa p-4 text-cream on-dark sm:p-5 lg:grid-cols-[auto_1fr_1fr_auto] lg:items-end">
        <button
          type="button"
          onClick={() => {
            setCounty("");
            geo.locate();
          }}
          disabled={geo.status === "locating"}
          className={buttonClass("primary", "lg", "w-full lg:w-auto")}
        >
          <PinIcon className="size-5" />
          {geo.status === "locating" ? "Finding you…" : usingGps ? "Update my location" : "Use my location"}
        </button>

        <div>
          <label htmlFor={ids.county} className="text-sm font-bold text-maize-300">
            Or choose a county
          </label>
          <select
            id={ids.county}
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-cream/20 bg-cocoa-700 px-3 text-base text-cream"
          >
            <option value="">{usingGps ? "Near me" : "All of Kenya"}</option>
            {counties.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={ids.q} className="text-sm font-bold text-maize-300">
            Search food or place
          </label>
          <div className="relative mt-1">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-cream/60" />
            <input
              id={ids.q}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              maxLength={50}
              placeholder="pilau, choma, Kibera…"
              className="block min-h-12 w-full rounded-2xl border-2 border-cream/20 bg-cocoa-700 pl-10 pr-3 text-base text-cream placeholder:text-cream/50"
            />
          </div>
        </div>

        {usingGps && (
          <div>
            <label htmlFor={ids.radius} className="text-sm font-bold text-maize-300">
              Distance
            </label>
            <select
              id={ids.radius}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-cream/20 bg-cocoa-700 px-3 text-base text-cream"
            >
              {RADII.map((r) => (
                <option key={r} value={r}>
                  {r} km
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
      {geo.error && (
        <p role="alert" className="mt-3 rounded-2xl bg-ember/10 px-4 py-2 font-semibold text-ember-700">
          {geo.error}
        </p>
      )}

      <div className="mt-8 flex items-baseline justify-between gap-3">
        <h3 className="display text-3xl text-cocoa sm:text-4xl">{heading}</h3>
        <p className="text-sm font-semibold text-cocoa-500" aria-live="polite">
          {loading ? "Searching…" : `${results.length} found`}
        </p>
      </div>

      {failed ? (
        <p className="mt-5 rounded-4xl bg-sand p-8 text-center text-lg">Search didn&apos;t work. Check your connection and try again.</p>
      ) : results.length === 0 && !loading ? (
        <div className="mt-5 rounded-4xl bg-sand p-8 text-center">
          <p className="text-lg font-bold">No kibandaskis here yet.</p>
          <p className="mt-1 text-cocoa-700">
            {usingGps && radius < 25 ? (
              <>
                Try a bigger distance:{" "}
                <button type="button" className="font-bold underline underline-offset-2" onClick={() => setRadius(RADII.find((r) => r > radius) ?? 25)}>
                  search {RADII.find((r) => r > radius) ?? 25} km
                </button>
              </>
            ) : (
              "Know a great kibanda nearby? Tell them to list it here."
            )}
          </p>
        </div>
      ) : (
        <ul className={`mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${loading ? "opacity-60" : ""}`}>
          {results.map((v) => (
            <li key={v.id}>
              <VendorCard vendor={v} demo={demo} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
