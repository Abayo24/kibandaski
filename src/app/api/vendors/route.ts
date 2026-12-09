import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { countyBySlug, countyByName } from "@/data/counties";
import { findVendors } from "@/lib/data/marketplace";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/**
 * GET /api/vendors?lat=-1.28&lng=36.82&radius=10&q=pilau&county=nairobi
 * Public discovery endpoint. Rate limited; returns only approved kibandaskis.
 */
const Query = z.object({
  lat: z.coerce.number().min(-5).max(5.5).optional(),
  lng: z.coerce.number().min(33.5).max(42.5).optional(),
  radius: z.coerce.number().min(0.5).max(100).optional(),
  county: z.string().max(40).optional(),
  q: z.string().max(50).optional(),
  limit: z.coerce.number().int().min(1).max(60).optional(),
});

export async function GET(req: NextRequest) {
  const limit = rateLimit(`vendors:${clientKey(req.headers)}`, { limit: 60, windowMs: 60_000 });
  if (!limit.ok) return NextResponse.json({ error: "Too many requests" }, { status: 429, headers: { "Retry-After": "60" } });

  const parsed = Query.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: "Invalid query" }, { status: 400 });
  const { lat, lng, radius, county, q, limit: max } = parsed.data;
  const countyName = county ? (countyBySlug(county) ?? countyByName(county))?.name : undefined;
  if (county && !countyName) return NextResponse.json({ error: "Unknown county" }, { status: 400 });

  try {
    const vendors = await findVendors({ lat, lng, radiusKm: radius, county: countyName, q, limit: max });
    return NextResponse.json(
      { vendors },
      // Location searches are personal: don't let shared caches keep them.
      { headers: { "Cache-Control": lat !== undefined ? "private, no-store" : "public, s-maxage=60, stale-while-revalidate=300" } },
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
