"use client";

import { useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { CheckIcon } from "@/components/ui/Icons";

/** Native share sheet on phones; copies the link elsewhere. */
export function ShareButton({ url, title, label = "Share", className = "" }: { url: string; title: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user cancelled */
    }
  }
  return (
    <button type="button" onClick={share} className={buttonClass("ghost", "lg", className)}>
      {copied ? <CheckIcon className="size-5" /> : null}
      <span aria-live="polite">{copied ? "Link copied" : label}</span>
    </button>
  );
}
