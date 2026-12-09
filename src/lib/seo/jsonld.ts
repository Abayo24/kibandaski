import { site, support } from "@/config/site";
import { categories } from "@/data/categories";
import type { MenuItem, Vendor } from "@/types/domain";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const abs = (src: string) => (src.startsWith("http") ? src : `${site.url}${src}`);

/** The marketplace itself: Organization + WebSite with a search action. */
export function platformJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#org`,
        name: site.name,
        url: site.url,
        logo: `${site.url}/icon.svg`,
        description: site.description,
        areaServed: { "@type": "Country", name: "Kenya" },
        contactPoint: { "@type": "ContactPoint", telephone: `+${support.whatsapp}`, contactType: "customer support", areaServed: "KE" },
        sameAs: site.social.map((s) => s.href),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        url: site.url,
        name: site.name,
        inLanguage: "en-KE",
        publisher: { "@id": `${site.url}/#org` },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${site.url}/?q={search_term_string}#near-me` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

/** One kibandaski: Restaurant (a LocalBusiness) with its Menu. */
export function vendorJsonLd(v: Vendor, items: MenuItem[]) {
  const url = `${site.url}/k/${v.slug}`;
  const prices = items.filter((i) => i.available).map((i) => i.price);
  return {
    "@context": "https://schema.org",
    "@type": ["Restaurant", "LocalBusiness"],
    "@id": `${url}#restaurant`,
    name: v.name,
    description: v.description || v.tagline || undefined,
    url,
    image: v.coverImage ? abs(v.coverImage) : undefined,
    telephone: `+${v.whatsapp}`,
    servesCuisine: ["Kenyan", "Street food"],
    priceRange: prices.length ? `KES ${Math.min(...prices)} – ${Math.max(...prices)}` : undefined,
    currenciesAccepted: "KES",
    address: {
      "@type": "PostalAddress",
      streetAddress: v.address || undefined,
      addressLocality: v.town,
      addressRegion: v.county,
      addressCountry: "KE",
    },
    geo: { "@type": "GeoCoordinates", latitude: v.lat, longitude: v.lng },
    openingHoursSpecification: v.hours.flatMap((h, i) =>
      h.closed ? [] : [{ "@type": "OpeningHoursSpecification", dayOfWeek: `https://schema.org/${DAYS[i]}`, opens: h.open, closes: h.close }],
    ),
    ...(v.delivery.offersDelivery && {
      areaServed: { "@type": "GeoCircle", geoMidpoint: { "@type": "GeoCoordinates", latitude: v.lat, longitude: v.lng }, geoRadius: v.delivery.radiusKm * 1000 },
    }),
    potentialAction: {
      "@type": "OrderAction",
      target: { "@type": "EntryPoint", urlTemplate: url, actionPlatform: ["https://schema.org/MobileWebPlatform", "https://schema.org/DesktopWebPlatform"] },
      deliveryMethod: [
        ...(v.delivery.offersDelivery ? ["http://purl.org/goodrelations/v1#DeliveryModeOwnFleet"] : []),
        ...(v.delivery.offersPickup ? ["http://purl.org/goodrelations/v1#DeliveryModePickUp"] : []),
      ],
    },
    hasMenu: {
      "@type": "Menu",
      name: `${v.name} menu`,
      hasMenuSection: categories
        .map((c) => ({
          "@type": "MenuSection",
          name: c.name,
          hasMenuItem: items
            .filter((i) => i.category === c.id)
            .map((i) => ({
              "@type": "MenuItem",
              name: i.name,
              description: i.description || undefined,
              image: abs(i.image.src),
              offers: {
                "@type": "Offer",
                price: i.price,
                priceCurrency: "KES",
                availability: i.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              },
            })),
        }))
        .filter((s) => s.hasMenuItem.length > 0),
    },
  };
}

/** Serialises JSON-LD safely for inline <script> tags. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
