"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "./env";

let client: SupabaseClient | null = null;

/** Browser client (used for photo uploads from the vendor dashboard). */
export function getSupabaseBrowser() {
  if (!supabaseConfig) throw new Error("Supabase is not configured");
  client ??= createBrowserClient(supabaseConfig.url, supabaseConfig.anonKey);
  return client;
}
