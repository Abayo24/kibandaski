import type { Metadata } from "next";
import Link from "next/link";
import { ForgotForm } from "@/components/vendor/AuthForms";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPage() {
  return (
    <div className="mx-auto max-w-md">
      <h1 className="display text-5xl text-ember">Forgot password</h1>
      <p className="mt-3 text-lg text-cocoa-700">Enter your email and we&apos;ll send you a link to set a new password.</p>
      <div className="mt-6 rounded-4xl bg-sand p-5 sm:p-7">
        <ForgotForm />
      </div>
      <p className="mt-4 text-center">
        <Link href="/vendor/login" className="font-bold underline underline-offset-2">Back to login</Link>
      </p>
    </div>
  );
}
