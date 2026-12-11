import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { authRedirect } from "@/domain/session";
import { supabaseEnv } from "./env";

/**
 * Runs on every request: refreshes the Supabase session, then sends visitors
 * away from workspace pages and signed-in users away from visitor pages.
 * This is the fast, optimistic check; pages check again with verifySession.
 */
export const updateSession = async (request: NextRequest) => {
  const { url, publishableKey } = supabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers)) {
          response.headers.set(key, value);
        }
      },
    },
  });

  // Do not put code between creating the client and this call: getClaims
  // validates the token and triggers the refresh that writes new cookies.
  const { data } = await supabase.auth.getClaims();

  const { pathname, searchParams } = request.nextUrl;
  const destination = authRedirect(
    pathname,
    searchParams.get("next"),
    Boolean(data?.claims),
  );
  if (!destination) return response;

  // Keep any refreshed auth cookies on the redirect.
  const redirect = NextResponse.redirect(new URL(destination, request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
};
