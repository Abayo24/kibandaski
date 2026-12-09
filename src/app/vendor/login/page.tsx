import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { LoginForm } from "@/components/vendor/AuthForms";
import { SocialSignIn } from "@/components/vendor/SocialSignIn";
import { getSession } from "@/lib/vendor/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Log in or list your kibandaski" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ mode?: string; error?: string }> }) {
  const { mode, error } = await searchParams;
  if (isSupabaseConfigured) {
    const { user } = await getSession();
    if (user) redirect("/vendor");
  }
  const signup = mode === "signup";
  return (
    <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-2">
      <div>
        <h1 className="display text-[clamp(2.6rem,8vw,4.5rem)] text-ember">{signup ? "List your kibandaski" : "Vendor login"}</h1>
        <p className="mt-3 text-lg text-cocoa-700">
          {signup
            ? "Create an account, add your menu and location, and customers near you can order on WhatsApp. Takes about 5 minutes."
            : "Manage your menu, opening hours, delivery and orders."}
        </p>
        {signup && (
          <ol className="mt-6 space-y-3">
            {["Create your account", "Add your name, WhatsApp and location pin", "Add dishes with photos and prices", "We check your listing, then you're live"].map((s, i) => (
              <li key={s} className="flex items-center gap-3 text-lg font-semibold">
                <span aria-hidden className="display grid size-10 shrink-0 place-items-center rounded-full bg-maize text-xl">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="rounded-4xl bg-sand p-5 sm:p-7">
        {error && (
          <p role="alert" className="mb-4 rounded-2xl bg-ember/10 px-4 py-3 font-semibold text-ember-700">
            That link has expired or was already used. Please log in or request a new one.
          </p>
        )}
        <SocialSignIn />
        <LoginForm mode={signup ? "signup" : "login"} />
        <p className="mt-4 text-center text-sm text-cocoa-500">
          By continuing you agree to our <Link href="/terms" className="underline underline-offset-2">Terms</Link> and{" "}
          <Link href="/privacy" className="underline underline-offset-2">Privacy Policy</Link>.
        </p>
      </div>
    </div>
  );
}
