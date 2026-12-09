"use client";

import { useActionState } from "react";
import { saveMenuItem, type FormState } from "@/app/vendor/actions";
import { categories } from "@/data/categories";
import { ImageUpload } from "./ImageUpload";
import { Field, FormMessage, SubmitButton, Toggle, described, inputCls } from "./ui";
import type { MenuItem } from "@/types/domain";

export function MenuItemForm({ vendorId, item }: { vendorId: string; item: MenuItem | null }) {
  const [state, action] = useActionState<FormState, FormData>(saveMenuItem, {});
  const e = state.errors ?? {};
  const hasPhoto = item && !item.image.src.startsWith("/images/");
  return (
    <form action={action} noValidate className="space-y-4 rounded-4xl bg-sand p-5 sm:p-6">
      {item && <input type="hidden" name="id" value={item.id} />}
      <Field id="name" label="Dish name" error={e.name} hint="e.g. Pilau Beef, Chapati (2 pcs)">
        <input {...described("name", e.name)} required maxLength={80} defaultValue={item?.name} className={inputCls(e.name)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="price" label="Price (KES)" error={e.price}>
          <input {...described("price", e.price)} type="number" inputMode="numeric" min={1} required defaultValue={item?.price} className={inputCls(e.price)} />
        </Field>
        <Field id="category" label="Category" error={e.category}>
          <select {...described("category", e.category)} required defaultValue={item?.category ?? ""} className={inputCls(e.category)}>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field id="description" label="Short description" optional error={e.description} hint="What's in it? e.g. Spiced rice with tender beef and kachumbari.">
        <textarea {...described("description", e.description)} rows={2} maxLength={240} defaultValue={item?.description} className={`${inputCls(e.description)} resize-y`} />
      </Field>
      <ImageUpload vendorId={vendorId} name="image" defaultValue={hasPhoto ? item.image.src : ""} label="Photo" />
      <div className="grid gap-2 sm:grid-cols-2">
        <Toggle name="available" defaultChecked={item?.available ?? true} label="Available today" hint="Turn off when it sells out" />
        <Toggle name="featured" defaultChecked={item?.featured ?? false} label="Popular" hint="Shown at the top of your page" />
      </div>
      <Field id="sort_order" label="Position in list" optional error={e.sort_order} hint="Lower numbers show first.">
        <input {...described("sort_order", e.sort_order)} type="number" inputMode="numeric" min={0} max={999} defaultValue={item?.sortOrder ?? 0} className={inputCls(e.sort_order)} />
      </Field>
      <FormMessage state={state} />
      <SubmitButton className="w-full">{item ? "Save dish" : "Add dish"}</SubmitButton>
    </form>
  );
}
