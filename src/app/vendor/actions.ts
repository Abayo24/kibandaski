"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { site } from "@/config/site";
import { createSupabaseServer } from "@/lib/supabase/server";
import { STORAGE_BUCKET } from "@/lib/supabase/env";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { getSession, requireAdmin, requireUser, requireVendor } from "@/lib/vendor/session";
import { MenuItemSchema, ORDER_STATUSES, VendorSchema, flatErrors, hoursFromForm, type FieldErrors } from "@/lib/vendor/schemas";

/**
 * Every action re-checks who is signed in. Row Level Security in the
 * database enforces the same rules again, so a forged request can't touch
 * another kibandaski's data.
 */

export type FormState = { ok?: boolean; message?: string; errors?: FieldErrors };

const refreshPublic = (slug?: string) => {
  revalidatePath("/");
  if (slug) revalidatePath(`/k/${slug}`);
};

async function limited(key: string, limit = 10) {
  const h = await headers();
  return !rateLimit(`${key}:${clientKey(h)}`, { limit, windowMs: 10 * 60_000 }).ok;
}

/* ------------------------------- Auth -------------------------------- */

const Credentials = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  if (await limited("signin")) return { message: "Too many attempts. Wait a few minutes and try again." };
  const parsed = Credentials.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { errors: flatErrors(parsed.error) };
  const sb = await createSupabaseServer();
  const { error } = await sb.auth.signInWithPassword(parsed.data);
  if (error) return { message: error.message.includes("confirm") ? "Confirm your email first. Check your inbox." : "Wrong email or password." };
  redirect("/vendor");
}

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  if (await limited("signup", 5)) return { message: "Too many attempts. Wait a few minutes and try again." };
  const parsed = Credentials.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { errors: flatErrors(parsed.error) };
  const sb = await createSupabaseServer();
  const { data, error } = await sb.auth.signUp({
    ...parsed.data,
    options: { emailRedirectTo: `${site.url}/auth/callback?next=/vendor/setup` },
  });
  if (error) return { message: error.message.includes("registered") ? "That email already has an account. Log in instead." : error.message };
  if (!data.session) return { ok: true, message: "Check your email and tap the link to confirm your account." };
  redirect("/vendor/setup");
}

export async function signOut() {
  const sb = await createSupabaseServer();
  await sb.auth.signOut();
  redirect("/vendor/login");
}

export async function requestPasswordReset(_: FormState, fd: FormData): Promise<FormState> {
  if (await limited("reset", 5)) return { message: "Too many attempts. Wait a few minutes and try again." };
  const email = z.string().trim().email().safeParse(fd.get("email"));
  if (!email.success) return { errors: { email: "Enter a valid email address" } };
  const sb = await createSupabaseServer();
  await sb.auth.resetPasswordForEmail(email.data, { redirectTo: `${site.url}/auth/callback?next=/vendor/update-password` });
  // Same answer whether or not the account exists (don't reveal who has accounts).
  return { ok: true, message: "If that email has an account, a reset link is on its way." };
}

export async function updatePassword(_: FormState, fd: FormData): Promise<FormState> {
  const { sb } = await requireUser();
  const pw = z.string().min(8, "Use at least 8 characters").max(72).safeParse(fd.get("password"));
  if (!pw.success) return { errors: { password: pw.error.issues[0]!.message } };
  const { error } = await sb.auth.updateUser({ password: pw.data });
  if (error) return { message: error.message };
  redirect("/vendor?password=updated");
}

/* ----------------------------- Kibandaski ----------------------------- */

export async function saveVendor(_: FormState, fd: FormData): Promise<FormState> {
  const { sb, user, vendor } = await requireUser();
  const parsed = VendorSchema.safeParse({
    ...Object.fromEntries(["name", "slug", "tagline", "description", "whatsapp", "county", "town", "address", "lat", "lng", "cover_image",
      "delivery_radius_km", "delivery_base_fee", "delivery_fee_per_km", "min_order"].map((k) => [k, fd.get(k) ?? ""])),
    offers_pickup: fd.get("offers_pickup"),
    offers_delivery: fd.get("offers_delivery"),
    hours: hoursFromForm(fd),
  });
  if (!parsed.success) return { errors: flatErrors(parsed.error), message: "Please fix the highlighted fields." };

  const row = parsed.data;
  const { error } = vendor
    ? await sb.from("vendors").update(row).eq("id", vendor.id)
    : await sb.from("vendors").insert({ ...row, owner_id: user.id });
  if (error) {
    if (error.code === "23505" && error.message.includes("slug")) return { errors: { slug: "That link is taken. Try adding your area, e.g. mama-pilau-kibera." } };
    if (error.code === "23505") return { message: "This account already has a kibandaski." };
    console.error("saveVendor", error);
    return { message: "We couldn't save. Please try again." };
  }
  refreshPublic(vendor?.slug ?? row.slug);
  if (!vendor) redirect("/vendor/menu?welcome=1");
  return { ok: true, message: "Saved." };
}

export async function toggleOpen(fd: FormData) {
  const { sb, vendor } = await requireVendor();
  await sb.from("vendors").update({ is_open: fd.get("open") === "true" }).eq("id", vendor.id);
  refreshPublic(vendor.slug);
  revalidatePath("/vendor");
}

/* ------------------------------- Menu -------------------------------- */

export async function saveMenuItem(_: FormState, fd: FormData): Promise<FormState> {
  const { sb, vendor } = await requireVendor();
  const id = String(fd.get("id") ?? "");
  const parsed = MenuItemSchema.safeParse({
    name: fd.get("name") ?? "",
    description: fd.get("description") ?? "",
    price: fd.get("price"),
    category: fd.get("category"),
    image: fd.get("image") ?? "",
    available: fd.get("available"),
    featured: fd.get("featured"),
    sort_order: fd.get("sort_order") || 0,
  });
  if (!parsed.success) return { errors: flatErrors(parsed.error), message: "Please fix the highlighted fields." };

  const row = { ...parsed.data, image: parsed.data.image || null };
  const { error } = id
    ? await sb.from("menu_items").update(row).eq("id", id).eq("vendor_id", vendor.id)
    : await sb.from("menu_items").insert({ ...row, vendor_id: vendor.id });
  if (error) {
    console.error("saveMenuItem", error);
    return { message: "We couldn't save this dish. Please try again." };
  }
  refreshPublic(vendor.slug);
  revalidatePath("/vendor/menu");
  redirect("/vendor/menu?saved=1");
}

export async function toggleMenuItem(fd: FormData) {
  const { sb, vendor } = await requireVendor();
  const field = fd.get("field") === "featured" ? "featured" : "available";
  await sb
    .from("menu_items")
    .update({ [field]: fd.get("value") === "true" })
    .eq("id", String(fd.get("id")))
    .eq("vendor_id", vendor.id);
  refreshPublic(vendor.slug);
  revalidatePath("/vendor/menu");
}

export async function deleteMenuItem(fd: FormData) {
  const { sb, vendor } = await requireVendor();
  await sb.from("menu_items").delete().eq("id", String(fd.get("id"))).eq("vendor_id", vendor.id);
  refreshPublic(vendor.slug);
  revalidatePath("/vendor/menu");
  redirect("/vendor/menu");
}

/* ------------------------------ Orders ------------------------------- */

export async function setOrderStatus(fd: FormData) {
  const { sb, vendor } = await requireVendor();
  const status = z.enum(ORDER_STATUSES).safeParse(fd.get("status"));
  if (!status.success) return;
  await sb.from("orders").update({ status: status.data }).eq("id", String(fd.get("id"))).eq("vendor_id", vendor.id);
  revalidatePath("/vendor/orders");
  revalidatePath("/vendor");
}

/* ------------------------------- Admin ------------------------------- */

export async function setVendorStatus(fd: FormData) {
  const { sb } = await requireAdmin();
  const status = z.enum(["pending", "approved", "suspended"]).safeParse(fd.get("status"));
  if (!status.success) return;
  const { data } = await sb.from("vendors").update({ status: status.data }).eq("id", String(fd.get("id"))).select("slug").maybeSingle();
  refreshPublic(data?.slug);
  revalidatePath("/admin");
}

/* ------------------------------ Account ------------------------------ */

/** Deletes the signed-in user's account, kibandaski, menu, orders and photos. */
export async function deleteAccount(_: FormState, fd: FormData): Promise<FormState> {
  const { sb, vendor } = await requireUser();
  if (String(fd.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") {
    return { errors: { confirm: "Type DELETE to confirm" } };
  }
  if (vendor) {
    const { data: files } = await sb.storage.from(STORAGE_BUCKET).list(vendor.id, { limit: 1000 });
    if (files?.length) await sb.storage.from(STORAGE_BUCKET).remove(files.map((f) => `${vendor.id}/${f.name}`));
  }
  const { error } = await sb.rpc("delete_my_account");
  if (error) {
    console.error("deleteAccount", error);
    return { message: "We couldn't delete your account. Please contact support." };
  }
  await sb.auth.signOut();
  refreshPublic(vendor?.slug);
  redirect("/?account=deleted");
}
