import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

/**
 * The account was signed in on another device after this one: sign this
 * browser out (only this one) and say why on the sign-in page.
 */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("locale");
  const locale = isLocale(raw) ? raw : defaultLocale;
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  return NextResponse.redirect(new URL(`/${locale}/login?error=other-device`, request.url));
}
