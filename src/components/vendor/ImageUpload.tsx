"use client";

import { useId, useRef, useState } from "react";
import { getSupabaseBrowser } from "@/lib/supabase/browser";
import { STORAGE_BUCKET } from "@/lib/supabase/env";
import { buttonClass } from "@/components/ui/button";

const MAX_SIDE = 1400;

/** Shrinks a phone photo to WebP (≤1400px) before upload, so it's fast on mobile data. */
async function compress(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.8));
  if (!blob) throw new Error("compress failed");
  return blob;
}

export function ImageUpload({ vendorId, name, defaultValue = "", label }: { vendorId: string; name: string; defaultValue?: string; label: string }) {
  const [url, setUrl] = useState(defaultValue);
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  async function onFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus("error");
      return;
    }
    setStatus("uploading");
    try {
      const blob = await compress(file);
      const path = `${vendorId}/${crypto.randomUUID()}.webp`;
      const sb = getSupabaseBrowser();
      const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, blob, { contentType: "image/webp", cacheControl: "31536000" });
      if (error) throw error;
      setUrl(sb.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl);
      setStatus("idle");
    } catch (e) {
      console.error(e);
      setStatus("error");
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="font-bold" id={`${id}-label`}>
        {label} <span className="font-normal text-cocoa-500">(optional)</span>
      </p>
      <div className="mt-1.5 flex items-center gap-4">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-sand-deep">
          {url ? (
            // Plain <img>: preview of a just-uploaded file
            <img src={url} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center text-sm text-cocoa-500">No photo</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <input
            ref={input}
            id={id}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            aria-labelledby={`${id}-label`}
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <button type="button" onClick={() => input.current?.click()} disabled={status === "uploading"} className={buttonClass("outline", "sm")}>
            {status === "uploading" ? "Uploading…" : url ? "Change photo" : "Take or choose photo"}
          </button>
          {url && (
            <button type="button" onClick={() => setUrl("")} className="text-left text-sm font-semibold text-cocoa-500 underline underline-offset-2">
              Remove photo
            </button>
          )}
        </div>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-2 text-sm font-semibold text-ember">
          That photo didn&apos;t upload. Try a different photo or check your connection.
        </p>
      )}
      <input type="hidden" name={name} value={url} />
    </div>
  );
}
