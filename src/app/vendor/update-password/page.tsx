import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/vendor/AuthForms";
import { requireUser } from "@/lib/vendor/session";

export const metadata: Metadata = { title: "Set a new password" };

export default async function UpdatePasswordPage() {
  await requireUser();
  return (
    <div className="mx-auto max-w-md">
      <h1 className="display text-5xl text-ember">New password</h1>
      <div className="mt-6 rounded-4xl bg-sand p-5 sm:p-7">
        <NewPasswordForm />
      </div>
    </div>
  );
}
