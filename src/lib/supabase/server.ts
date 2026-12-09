import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { supabaseConfig } from "./env";

/** Signed-in client for server components, actions and route handlers (reads the session cookie). */
export async function createSupabaseServer() {
  if (!supabaseConfig) throw new Error("Supabase is not configured");
  const store = await cookies();
  return createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          /* called from a Server Component: the proxy refreshes cookies instead */
        }
      },
    },
  });
}

/** Cookie-less client for public reads, so public pages stay cacheable. */
export function createSupabasePublic() {
  if (!supabaseConfig) throw new Error("Supabase is not configured");
  return createClient(supabaseConfig.url, supabaseConfig.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
