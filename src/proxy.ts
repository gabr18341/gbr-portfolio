import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Redirects "/" (and any un-prefixed path) to the matching locale, e.g. "/en".
export default createMiddleware(routing);

export const config = {
  // Skip Next internals, API routes and any file with an extension (images, icons, robots.txt…).
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
