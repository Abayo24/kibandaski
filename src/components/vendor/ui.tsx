"use client";

import { useFormStatus } from "react-dom";
import { buttonClass } from "@/components/ui/button";

export const inputCls = (err?: string) =>
  `mt-1.5 block w-full rounded-2xl border-2 bg-white px-4 py-3 text-base text-cocoa placeholder:text-cocoa-500/80 transition-colors focus:border-ember ${
    err ? "border-ember" : "border-sand-deep"
  }`;

export function Field({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label} {optional && <span className="font-normal text-cocoa-500">(optional)</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-cocoa-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-ember">
          <span aria-hidden className="font-black">!</span>
          {error}
        </p>
      )}
    </div>
  );
}

/** aria props for an input inside <Field>. */
export const described = (id: string, error?: string, hint?: string) => ({
  id,
  name: id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
});

export function SubmitButton({ children, pending: pendingLabel = "Saving…", variant = "primary", className = "" }: {
  children: React.ReactNode;
  pending?: string;
  variant?: Parameters<typeof buttonClass>[0];
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={buttonClass(variant, "lg", className)}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormMessage({ state }: { state: { ok?: boolean; message?: string } }) {
  if (!state.message) return null;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={`rounded-2xl px-4 py-3 font-semibold ${state.ok ? "bg-sukuma-100 text-sukuma" : "bg-ember/10 text-ember-700"}`}
    >
      {state.message}
    </p>
  );
}

export function Toggle({ name, defaultChecked, label, hint }: { name: string; defaultChecked?: boolean; label: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-white p-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span
        aria-hidden
        className="relative mt-0.5 inline-block h-7 w-12 shrink-0 rounded-full bg-cocoa/20 transition-colors after:absolute after:left-1 after:top-1 after:size-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-sukuma peer-checked:after:translate-x-5 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cocoa"
      />
      <span>
        <span className="block font-bold">{label}</span>
        {hint && <span className="block text-sm text-cocoa-500">{hint}</span>}
      </span>
    </label>
  );
}
