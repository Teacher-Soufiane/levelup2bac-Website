import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { updateSession } from "@/lib/supabase/proxy";

const PROTECTED = ["dashboard", "admin", "courses", "lessons", "reset-password"];

function preferredLocale(request: NextRequest): Locale {
  const fromCookie = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(fromCookie)) return fromCookie;

  const header = request.headers.get("accept-language") ?? "";
  for (const part of header.split(",")) {
    const code = part.split(";")[0].trim().slice(0, 2).toLowerCase();
    if (isLocale(code)) return code;
  }
  return defaultLocale;
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const [, first, second] = pathname.split("/");

  // Route handlers under /auth and /materials are not localized.
  if (first === "auth" || first === "materials") return (await updateSession(request)).response;

  // Add the locale prefix to every page URL: /login -> /fr/login
  if (!isLocale(first)) {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale(request)}${pathname === "/" ? "" : pathname}`;
    url.search = search;
    return NextResponse.redirect(url);
  }

  const { response, userId } = await updateSession(request);
  const locale = first;

  const redirectKeepingCookies = (path: string) => {
    const res = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  if (!userId && PROTECTED.includes(second)) {
    return redirectKeepingCookies(`/${locale}/login`);
  }
  // Signed-in visitors on /login or /signup are sent on by those pages themselves,
  // after the profile check, so a session without a profile can't loop here.

  // Remember the chosen language for the next visit to "/".
  if (request.cookies.get(LOCALE_COOKIE)?.value !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return response;
}

export const config = {
  matcher: [
    // Everything except Next internals, metadata files and static assets.
    "/((?!_next/static|_next/image|favicon.ico|icon.png|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
