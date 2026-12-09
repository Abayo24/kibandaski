"use client";

import Link from "next/link";
import { useEffect } from "react";
import { buttonClass } from "@/components/ui/button";

/** Shown when a page fails to load (network hiccup, database down…). */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="container-page grid min-h-[60dvh] place-items-center py-20 text-center">
      <div>
        <p aria-hidden className="display text-[clamp(4rem,20vw,9rem)] text-maize">Pole!</p>
        <h1 className="display text-4xl text-ember sm:text-5xl">Something went wrong</h1>
        <p className="mx-auto mt-3 max-w-md text-lg text-cocoa-700">It&apos;s probably a connection hiccup. Try again in a moment.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 min-[430px]:flex-row">
          <button type="button" onClick={reset} className={buttonClass("primary", "lg")}>
            Try again
          </button>
          <Link href="/" className={buttonClass("outline", "lg")}>
            Go home
          </Link>
        </div>
      </div>
    </section>
  );
}
