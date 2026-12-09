import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { createSupabaseServer } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { toVendor } from "@/lib/data/mappers";
import type { Vendor } from "@/types/domain";

/** The signed-in user, their role and their kibandaski (if they've set one up). */
export const getSession = cache(async () => {
  // Demo mode: nobody can be signed in (the vendor layout shows a setup notice).
  if (!isSupabaseConfigured) redirect("/vendor/login");
  const sb = await createSupabaseServer();
  const {
    data: { user },
  } = await sb.auth.getUser();
  if (!user) return { sb, user: null, isAdmin: false, vendor: null as Vendor | null };
  const [{ data: profile }, { data: vendorRow }] = await Promise.all([
    sb.from("profiles").select("role").eq("id", user.id).maybeSingle(),
    sb.from("vendors").select("*").eq("owner_id", user.id).maybeSingle(),
  ]);
  return { sb, user, isAdmin: profile?.role === "admin", vendor: vendorRow ? toVendor(vendorRow) : null };
});

export async function requireUser() {
  const s = await getSession();
  if (!s.user) redirect("/vendor/login");
  return { ...s, user: s.user };
}

export async function requireVendor() {
  const s = await requireUser();
  if (!s.vendor) redirect("/vendor/setup");
  return { ...s, vendor: s.vendor };
}

export async function requireAdmin() {
  const s = await requireUser();
  if (!s.isAdmin) redirect("/vendor");
  return s;
}
