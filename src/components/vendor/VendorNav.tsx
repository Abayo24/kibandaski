import Link from "next/link";
import { signOut } from "@/app/vendor/actions";

const TABS = [
  { href: "/vendor", label: "Today" },
  { href: "/vendor/orders", label: "Orders" },
  { href: "/vendor/menu", label: "Menu" },
  { href: "/vendor/settings", label: "Settings" },
];

/** Dashboard tabs. `active` is the current tab href. */
export function VendorNav({ active, slug, isAdmin, newOrders = 0 }: { active: string; slug?: string; isAdmin?: boolean; newOrders?: number }) {
  return (
    <nav aria-label="Dashboard" className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max items-center gap-2">
        {TABS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              aria-current={active === t.href ? "page" : undefined}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-sand px-4 font-bold text-cocoa transition-colors hover:bg-sand-deep aria-[current=page]:bg-cocoa aria-[current=page]:text-cream"
            >
              {t.label}
              {t.href === "/vendor/orders" && newOrders > 0 && (
                <span className="grid min-w-6 place-items-center rounded-full bg-ember px-1.5 text-xs text-cream">
                  {newOrders}
                  <span className="sr-only"> new</span>
                </span>
              )}
            </Link>
          </li>
        ))}
        {slug && (
          <li>
            <Link href={`/k/${slug}`} className="inline-flex min-h-11 items-center rounded-full px-4 font-bold text-ember underline underline-offset-4">
              View my page
            </Link>
          </li>
        )}
        {isAdmin && (
          <li>
            <Link href="/admin" className="inline-flex min-h-11 items-center rounded-full px-4 font-bold text-sukuma underline underline-offset-4">
              Admin
            </Link>
          </li>
        )}
        <li>
          <form action={signOut}>
            <button type="submit" className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-cocoa-500 hover:text-ember">
              Log out
            </button>
          </form>
        </li>
      </ul>
    </nav>
  );
}
