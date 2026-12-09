"use client";

import { useActionState } from "react";
import { deleteAccount, type FormState } from "@/app/vendor/actions";
import { Field, FormMessage, SubmitButton, described, inputCls } from "./ui";

export function DeleteAccount() {
  const [state, action] = useActionState<FormState, FormData>(deleteAccount, {});
  const e = state.errors ?? {};
  return (
    <details className="rounded-4xl border-2 border-dashed border-ember/40 p-5">
      <summary className="cursor-pointer text-lg font-bold text-ember">Delete my account</summary>
      <p className="mt-3 text-cocoa-700">
        This permanently deletes your login, your kibandaski page, menu, photos and order history. Customers will no
        longer find you. This can&apos;t be undone. To take a break instead, use &ldquo;Close for today&rdquo;.
      </p>
      <form action={action} className="mt-4 space-y-3">
        <Field id="confirm" label="Type DELETE to confirm" error={e.confirm}>
          <input {...described("confirm", e.confirm)} autoComplete="off" className={inputCls(e.confirm)} />
        </Field>
        <FormMessage state={state} />
        <SubmitButton variant="ember" pending="Deleting…">Delete everything</SubmitButton>
      </form>
    </details>
  );
}
