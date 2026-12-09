import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { supabaseConfig } from "@/lib/supabase/env";

/**
 * Runs before /vendor, /admin and /auth pages: refreshes the Supabase login
 * cookie and sends signed-out visitors to the login page. Public pages never
 * pass through here, so they stay fully cacheable.
 */
const PUBLIC_VENDOR_PATHS = ["/vendor/login", "/vendor/forgot"];

export async function proxy(request: NextRequest) {
  if (!supabaseConfig) return NextResponse.next();

  let response = NextResponse.next({ request });
  const sb = createServerClient(supabaseConfig.url, supabaseConfig.anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });

  const {
    data: { user },
  } = await sb.auth.getUser();

  const path = request.nextUrl.pathname;
  const needsLogin = (path.startsWith("/vendor") && !PUBLIC_VENDOR_PATHS.some((p) => path.startsWith(p))) || path.startsWith("/admin");
  if (!user && needsLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/vendor/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/vendor/:path*", "/admin/:path*", "/auth/:path*"],
};
