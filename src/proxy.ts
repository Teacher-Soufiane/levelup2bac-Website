import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale, LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { updateSession } from "@/lib/supabase/proxy";
import { DEVICE_COOKIE, DEVICE_COOKIE_MAX_AGE } from "@/lib/device-cookie";

const JUST_SIGNED_IN = "just_signed_in";
const PROTECTED = ["dashboard", "admin", "courses", "lessons", "progress", "reset-password", "devices"];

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

  // Give this browser a device id (before the session refresh, so pages see it now).
  let newDevice: string | null = null;
  if (!request.cookies.get(DEVICE_COOKIE)?.value) {
    newDevice = crypto.randomUUID();
    request.cookies.set(DEVICE_COOKIE, newDevice);
  }

  const { response, userId } = await updateSession(request);
  const locale = first;
  if (newDevice) {
    response.cookies.set(DEVICE_COOKIE, newDevice, {
      path: "/",
      maxAge: DEVICE_COOKIE_MAX_AGE,
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  }

  const redirectKeepingCookies = (path: string) => {
    const res = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  // Set by the sign-in action for one minute, to spot a session the browser didn't keep.
  const justSignedIn = request.cookies.has(JUST_SIGNED_IN);
  if (!userId && PROTECTED.includes(second)) {
    const res = redirectKeepingCookies(`/${locale}/login${justSignedIn ? "?error=session" : ""}`);
    if (justSignedIn) res.cookies.delete(JUST_SIGNED_IN);
    return res;
  }
  if (userId && justSignedIn) response.cookies.delete(JUST_SIGNED_IN);

  // Remember the chosen language for the next visit to "/".
  if (request.cookies.get(LOCALE_COOKIE)?.value !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  }
  return response;
}

export const config = {
  matcher: [
    // Everything except Next internals, metadata files and static assets.
    "/((?!_next/static|_next/image|favicon.ico|icon.png|robots.txt|sitemap.xml|brand/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
