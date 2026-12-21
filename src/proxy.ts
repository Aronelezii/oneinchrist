import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { isMissingContent } from "@/lib/content/repository";
import { checkBiblePath } from "./lib/bible/address";
import { isMissingPlan } from "./lib/plans/repository";
import { isGuestOnlyPath, isProtectedPath } from "./lib/auth/redirects";
import { updateSession } from "./lib/supabase/proxy";
import { accountRoutes, authRoutes } from "./lib/site";

const handleI18nRouting = createMiddleware(routing);

const hadSessionCookie = (request: NextRequest) =>
  request.cookies.getAll().some((c) => /^sb-.+-auth-token(\.\d+)?$/.test(c.name));
const localePrefix = new RegExp(`^/(${routing.locales.join("|")})(?=/|$)`);

/**
 * 1. next-intl resolves the locale (and may redirect, e.g. /en/x → /x).
 * 2. Supabase refreshes the session cookie on the response.
 * 3. Optimistic route guard: signed-out visitors are sent to /login from the
 *    account area, and signed-in users skip the login and sign-up pages.
 *    Pages and Server Actions still check the session themselves.
 * 4. Bible addresses: a book or chapter that does not exist gets a real 404,
 *    and the default translation's long address leads to the short one. The
 *    page cannot do this itself, because its shell is sent with status 200.
 *    Devotionals, articles, categories, authors and reading plans work the
 *    same way.
 */
export default async function proxy(request: NextRequest) {
  const response = handleI18nRouting(request);
  if (response.headers.has("location")) return response;

  const localeInPath = request.nextUrl.pathname.match(localePrefix)?.[0] ?? "";
  const bible = checkBiblePath(request.nextUrl.pathname.slice(localeInPath.length));
  if (bible?.redirect) {
    return NextResponse.redirect(new URL(`${localeInPath}${bible.redirect}${request.nextUrl.search}`, request.url));
  }

  const requestedPath = request.nextUrl.pathname.slice(localeInPath.length);
  const missingPage = Boolean(bible?.missing) || isMissingContent(requestedPath) || isMissingPlan(requestedPath);

  const { userId } = await updateSession(request, response);

  const { pathname, search } = request.nextUrl;
  const prefix = pathname.match(localePrefix)?.[0] ?? "";
  const path = pathname.slice(prefix.length) || "/";

  let target: URL | null = null;
  if (!userId && isProtectedPath(path)) {
    target = new URL(`${prefix}${authRoutes.login}`, request.url);
    target.searchParams.set("next", `${path}${search}`);
    // Auth cookies were sent but no longer hold a valid session: it expired
    // or was revoked (for example by "sign out everywhere").
    if (hadSessionCookie(request)) target.searchParams.set("status", "session-expired");
  } else if (userId && isGuestOnlyPath(path)) {
    target = new URL(`${prefix}${accountRoutes.dashboard}`, request.url);
  }
  if (!target) {
    if (!missingPage) return response;
    // The catch-all page for unknown addresses, which answers with a real 404.
    const missing = new URL(`${localeInPath || `/${routing.defaultLocale}`}/missing-passage`, request.url);
    return NextResponse.rewrite(missing, { headers: response.headers });
  }

  const redirect = NextResponse.redirect(target);
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  for (const header of ["cache-control", "expires", "pragma"]) {
    const value = response.headers.get(header);
    if (value) redirect.headers.set(header, value);
  }
  return redirect;
}

export const config = {
  // Everything except API routes, the email-link handler, Next.js internals
  // and files with an extension.
  matcher: "/((?!api|auth/|_next|_vercel|.*\\..*).*)",
};
