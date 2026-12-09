"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { CloseIcon, MenuIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { buttonClass } from "@/components/ui/button";
import { useDialog } from "@/components/ui/useDialog";
import { KitengeBand } from "@/components/art/Art";
import { site, support } from "@/config/site";
import { whatsappLink } from "@/lib/ordering/whatsapp";

export function Navbar() {
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const closeNav = useCallback(() => setNavOpen(false), []);
  const navRef = useDialog(navOpen, closeNav);
  const inDashboard = pathname.startsWith("/vendor") || pathname.startsWith("/admin");

  const isActive = (href: string) => !href.includes("#") && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-sand-deep/60 bg-cream/90 backdrop-blur-md supports-[not(backdrop-filter:blur(1px))]:bg-cream">
      <div className="container-page flex h-[var(--header-h)] items-center justify-between gap-3">
        <Logo />

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {site.nav.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className="relative inline-flex min-h-11 items-center rounded-full px-3 font-semibold text-cocoa-700 transition-colors hover:text-ember aria-[current=page]:text-ember after:absolute after:inset-x-3 after:bottom-1.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform aria-[current=page]:after:scale-x-100 hover:after:scale-x-100 lg:px-4 lg:after:inset-x-4"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {inDashboard ? (
            <Link href="/vendor" className={buttonClass("primary", "sm")}>
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/vendor" className="hidden min-h-11 items-center rounded-full px-3 font-semibold text-cocoa-700 hover:text-ember lg:inline-flex">
                Vendor login
              </Link>
              {/* Wrappers do the show/hide: buttonClass sets display itself. */}
              <span className="hidden sm:block">
                <Link href="/vendor/login?mode=signup" className={buttonClass("primary", "sm", "whitespace-nowrap")}>
                  List your kibandaski
                </Link>
              </span>
              <span className="sm:hidden">
                <Link href="/#near-me" className={buttonClass("primary", "sm", "whitespace-nowrap")} aria-label="Find food near me">
                  <PinIcon className="size-5" />
                  Near me
                </Link>
              </span>
            </>
          )}
          <button
            type="button"
            onClick={() => setNavOpen(true)}
            className="grid size-11 place-items-center rounded-full text-cocoa hover:bg-sand md:hidden"
            aria-label="Open menu"
            aria-expanded={navOpen}
            aria-controls="mobile-nav"
          >
            <MenuIcon />
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      <dialog ref={navRef} id="mobile-nav" className="sheet from-top on-dark !bg-ember text-cream" aria-label="Menu">
        <div className="container-page flex h-[var(--header-h)] items-center justify-between">
          <span className="display text-[1.6rem] normal-case text-maize">Kibandaski</span>
          <button type="button" onClick={closeNav} className="grid size-11 place-items-center rounded-full hover:bg-ember-700" aria-label="Close menu">
            <CloseIcon />
          </button>
        </div>
        <nav aria-label="Mobile" className="container-page pb-8 pt-4">
          <ul className="space-y-1">
            {[...site.nav, { label: "Vendor login", href: "/vendor" }].map((l, i) => (
              <li key={l.href} className="animate-rise" style={{ animationDelay: `${i * 50}ms` }}>
                <Link
                  href={l.href}
                  onClick={closeNav}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className="display block py-2 text-5xl text-cream aria-[current=page]:text-maize"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/vendor/login?mode=signup" onClick={closeNav} className={buttonClass("primary", "lg", "mt-8 w-full")}>
            List your kibandaski
          </Link>
          <a
            href={whatsappLink(support.whatsapp, "Hello Kibandaski, I need help.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex items-center justify-center gap-2 font-bold text-cream/90 underline underline-offset-4"
          >
            <WhatsAppIcon className="size-5" />
            Need help? WhatsApp {support.phoneDisplay}
          </a>
        </nav>
        <KitengeBand />
      </dialog>
    </header>
  );
}
