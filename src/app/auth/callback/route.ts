import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { defaultLocale, isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

/** Only allow redirects to paths on this site. */
function safeNext(value: string | null) {
  if (value && value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return `/${defaultLocale}/dashboard`;
}

/**
 * Landing point for links in Supabase emails (sign-up confirmation, password
 * reset). Exchanges the one-time code for a session, then continues to `next`.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNext(searchParams.get("next"));
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const supabase = await createClient();
  let ok = false;
  if (code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }

  const locale = next.split("/")[1] || defaultLocale;

  // First Google sign-in: the profile was created without a language, so use
  // the language of the page the student started from.
  if (ok && code && isLocale(locale)) {
    const { data } = await supabase.auth.getUser();
    const u = data.user;
    if (u && u.app_metadata?.provider !== "email" && Date.now() - new Date(u.created_at).getTime() < 10 * 60 * 1000) {
      await supabase.from("profiles").update({ locale }).eq("id", u.id);
    }
  }
  // Invited by the teacher ("Add user"): the account has no password yet, so
  // the first sign-in goes to "choose your password" whatever the link said.
  if (ok) {
    const { data } = await supabase.auth.getUser();
    if (data.user?.user_metadata?.needs_password) {
      const lang = isLocale(data.user.user_metadata.locale) ? data.user.user_metadata.locale : isLocale(locale) ? locale : defaultLocale;
      return NextResponse.redirect(new URL(`/${lang}/reset-password`, origin));
    }
  }
  return NextResponse.redirect(new URL(ok ? next : `/${locale}/login?error=link`, origin));
}
