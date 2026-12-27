import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

/** Resolves the language of each request. */
export default createMiddleware(routing);

export const config = {
  // Everything except API routes, Next.js internals and files with an extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
