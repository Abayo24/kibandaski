import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { Eyebrow } from "@/components/ui/SectionHeading";
import { categories as allCategories } from "@/data/categories";
import { formatKES } from "@/lib/format";
import { Chilli, CurlyArrow, Sparkle } from "@/components/art/Art";
import type { MenuItem } from "@/types/domain";

/** A kibandaski's menu: heading, category filters and dish grid. */
export function MenuSection({ items, vendorName }: { items: MenuItem[]; vendorName: string }) {
  const present = new Set(items.map((i) => i.category));
  const categories = [...allCategories].sort((a, b) => a.sortOrder - b.sortOrder).filter((c) => present.has(c.id));
  const available = items.filter((i) => i.available);
  const minPrice = available.length ? Math.min(...available.map((i) => i.price)) : null;
  const initial = items.some((i) => i.featured && i.available) ? "popular" : "all";

  return (
    <section id="menu" aria-labelledby="menu-heading" className="container-page relative py-12 sm:py-16">
      <div className="mb-8 flex flex-col gap-4 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="relative">
          <Chilli className="sway absolute -top-4 left-40 w-10 rotate-12 sm:left-48 sm:w-12" />
          <Sparkle className="twinkle absolute -right-8 top-10 hidden size-7 text-maize sm:block" />
          <Eyebrow className="text-sukuma">Menu ya leo</Eyebrow>
          <h2 id="menu-heading" className="display mt-3 text-[clamp(2.4rem,8vw,4.75rem)] text-ember [text-wrap:wrap]">
            What are you{" "}
            <span className="relative inline-block">
              eating today?
              <svg aria-hidden viewBox="0 0 300 24" preserveAspectRatio="none" className="absolute -bottom-[0.14em] left-0 h-[0.16em] w-full text-maize">
                <path d="M3 15C70 4 170 6 297 14" fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" pathLength={1} className="draw-in" />
              </svg>
            </span>
          </h2>
        </div>
        <p className="relative max-w-sm text-lg text-cocoa-700 lg:text-right">
          <CurlyArrow className="absolute -bottom-16 right-4 hidden w-20 rotate-[10deg] text-ember lg:block" />
          {minPrice !== null && (
            <>
              Prices from <strong className="text-cocoa">{formatKES(minPrice)}</strong>.{" "}
            </>
          )}
          Tap <strong className="text-cocoa">Add</strong>, then send your order to {vendorName} on WhatsApp.
        </p>
      </div>
      {items.length === 0 ? (
        <p className="rounded-4xl bg-sand p-8 text-center text-lg text-cocoa-700">The menu is being prepared. Check back soon!</p>
      ) : (
        <MenuExplorer categories={categories} items={items} initial={initial} groupHeadingLevel="h3" />
      )}
    </section>
  );
}
