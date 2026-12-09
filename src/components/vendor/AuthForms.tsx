"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, signIn, signUp, updatePassword, type FormState } from "@/app/vendor/actions";
import { Field, FormMessage, SubmitButton, described, inputCls } from "./ui";

export function LoginForm({ mode }: { mode: "login" | "signup" }) {
  const [state, action] = useActionState<FormState, FormData>(mode === "signup" ? signUp : signIn, {});
  const e = state.errors ?? {};
  if (state.ok) return <FormMessage state={state} />;
  return (
    <form action={action} noValidate className="space-y-4">
      <Field id="email" label="Email" error={e.email}>
        <input {...described("email", e.email)} type="email" autoComplete="email" required className={inputCls(e.email)} />
      </Field>
      <Field id="password" label="Password" error={e.password} hint={mode === "signup" ? "At least 8 characters." : undefined}>
        <input
          {...described("password", e.password, mode === "signup" ? "x" : undefined)}
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          minLength={8}
          className={inputCls(e.password)}
        />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full" pending={mode === "signup" ? "Creating account…" : "Logging in…"}>
        {mode === "signup" ? "Create account" : "Log in"}
      </SubmitButton>
      <p className="text-center text-cocoa-700">
        {mode === "signup" ? (
          <>
            Already listed? <Link href="/vendor/login" className="font-bold underline underline-offset-2">Log in</Link>
          </>
        ) : (
          <>
            New here? <Link href="/vendor/login?mode=signup" className="font-bold underline underline-offset-2">List your kibandaski</Link>
            <span aria-hidden> · </span>
            <Link href="/vendor/forgot" className="font-bold underline underline-offset-2">Forgot password</Link>
          </>
        )}
      </p>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(requestPasswordReset, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      <Field id="email" label="Email" error={e.email}>
        <input {...described("email", e.email)} type="email" autoComplete="email" required className={inputCls(e.email)} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full" pending="Sending…">Send reset link</SubmitButton>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="space-y-4">
      <Field id="password" label="New password" error={e.password} hint="At least 8 characters.">
        <input {...described("password", e.password, "x")} type="password" autoComplete="new-password" required minLength={8} className={inputCls(e.password)} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full">Save new password</SubmitButton>
    </form>
  );
}
