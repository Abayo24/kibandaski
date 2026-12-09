import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { counties } from "@/data/counties";
import { listVendorSlugs } from "@/lib/data/marketplace";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const vendors = await listVendorSlugs().catch(() => []);
  return [
    { url: `${site.url}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${site.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${site.url}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${site.url}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${site.url}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...counties.map((c) => ({ url: `${site.url}/county/${c.slug}`, lastModified: now, changeFrequency: "daily" as const, priority: 0.7 })),
    ...vendors.map((v) => ({ url: `${site.url}/k/${v.slug}`, lastModified: v.updatedAt ? new Date(v.updatedAt) : now, changeFrequency: "daily" as const, priority: 0.8 })),
  ];
}
