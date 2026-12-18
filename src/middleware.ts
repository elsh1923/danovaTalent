import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "@/lib/supabase/env";
import { safeNext } from "@/lib/safe-next";

/**
 * Keeps sign-in sessions fresh (Supabase rotates its tokens) on pages that use them,
 * and sends signed-out visitors to the right sign-in page:
 *   /staff/*   → /staff/login        (staff, email + password)
 *   /account   → /account/sign-in    (candidates, email link)
 */
export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });
  if (!supabaseConfigured) return response;

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  // Must be called right after creating the client: refreshes the session if needed
  const { data: { user } } = await supabase.auth.getUser();
  const path = request.nextUrl.pathname;

  const go = (pathname: string, params: Record<string, string> = {}) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = new URLSearchParams(params).toString();
    const r = NextResponse.redirect(url);
    response.cookies.getAll().forEach((c) => r.cookies.set(c)); // keep refreshed tokens
    return r;
  };

  if (path.startsWith("/staff")) {
    const isLogin = path === "/staff/login";
    if (!user && !isLogin) return go("/staff/login");
    if (user && isLogin) return go("/staff/requests");
  }

  if (path === "/account" && !user) return go("/account/sign-in", { next: "/account" });
  if (path === "/account/sign-in" && user) {
    return go(safeNext(request.nextUrl.searchParams.get("next")));
  }

  return response;
}

export const config = { matcher: ["/staff", "/staff/:path*", "/account", "/account/:path*", "/jobs/:path*", "/register"] };
