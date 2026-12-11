"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { siteOrigin } from "@/lib/site-url";

export type FormState = {
  error?: string;
  message?: string;
  email?: string;
  fullName?: string;
  /** Offer to resend the confirmation email (sign-in with an unconfirmed address). */
  canResend?: boolean;
};

type ErrorKey = keyof ReturnType<typeof getDictionary>["auth"]["errors"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;
/** Same rule as Supabase (Auth > Email > Password requirements: letters and digits). */
const strongEnough = (p: string) => p.length >= MIN_PASSWORD && /[a-zA-Z]/.test(p) && /\d/.test(p);

function readLocale(formData: FormData): Locale {
  const value = formData.get("locale");
  return typeof value === "string" && isLocale(value) ? value : defaultLocale;
}

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function errorKeyFor(code: string | undefined): ErrorKey {
  switch (code) {
    case "invalid_credentials":
      return "invalidCredentials";
    case "email_not_confirmed":
      return "emailNotConfirmed";
    case "user_already_exists":
    case "email_exists":
      return "userExists";
    case "weak_password":
      return "weakPassword";
    case "email_address_invalid":
      return "invalidEmail";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rateLimited";
    default:
      return "generic";
  }
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = readLocale(formData);
  const t = getDictionary(locale).auth.errors;
  const email = field(formData, "email");
  const password = (formData.get("password") as string | null) ?? "";

  if (!isSupabaseConfigured) return { error: t.notConfigured, email };
  if (!email || !password) return { error: t.missingFields, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    const key = errorKeyFor(error.code);
    return { error: t[key], email, canResend: key === "emailNotConfirmed" };
  }

  // Check the account is usable before leaving the page, so a problem shows
  // here as a message instead of a silent bounce back to this form.
  if (!(await getCurrentProfile())) return { error: t.profile, email };

  (await cookies()).set("just_signed_in", "1", { path: "/", maxAge: 60, httpOnly: true, sameSite: "lax" });
  redirect(`/${locale}/dashboard`);
}

export async function resendConfirmation(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = readLocale(formData);
  const dict = getDictionary(locale).auth;
  const email = field(formData, "email");

  if (!isSupabaseConfigured) return { error: dict.errors.notConfigured, email };
  if (!EMAIL_RE.test(email)) return { error: dict.errors.invalidEmail, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/${locale}/dashboard` },
  });
  if (error && errorKeyFor(error.code) === "rateLimited") return { error: dict.errors.rateLimited, email };
  // Same answer whether or not the address exists or is already confirmed.
  return { message: dict.resent, email };
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = readLocale(formData);
  const dict = getDictionary(locale).auth;
  const t = dict.errors;
  const fullName = field(formData, "fullName").slice(0, 120);
  const email = field(formData, "email");
  const password = (formData.get("password") as string | null) ?? "";
  const keep = { email, fullName };

  if (!isSupabaseConfigured) return { error: t.notConfigured, ...keep };
  if (!fullName || !email || !password) return { error: t.missingFields, ...keep };
  if (!EMAIL_RE.test(email)) return { error: t.invalidEmail, ...keep };
  if (!strongEnough(password)) return { error: t.weakPassword, ...keep };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, locale },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/${locale}/dashboard`,
    },
  });
  if (error) return { error: t[errorKeyFor(error.code)], ...keep };

  // Supabase hides existing emails by returning a user with no identities.
  if (data.user && data.user.identities?.length === 0) return { error: t.userExists, ...keep };

  // Email confirmation turned off: the student is signed in straight away.
  if (data.session) redirect(`/${locale}/dashboard`);

  return { message: dict.checkEmail };
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = readLocale(formData);
  const dict = getDictionary(locale).auth;
  const email = field(formData, "email");

  if (!isSupabaseConfigured) return { error: dict.errors.notConfigured, email };
  if (!EMAIL_RE.test(email)) return { error: dict.errors.invalidEmail, email };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/${locale}/reset-password`,
  });
  // Same answer whether or not the account exists, so emails can't be probed.
  if (error && errorKeyFor(error.code) === "rateLimited") {
    return { error: dict.errors.rateLimited, email };
  }
  return { message: dict.forgotSent };
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = readLocale(formData);
  const t = getDictionary(locale).auth.errors;
  const password = (formData.get("password") as string | null) ?? "";

  if (!isSupabaseConfigured) return { error: t.notConfigured };
  if (!strongEnough(password)) return { error: t.weakPassword };

  const supabase = await createClient();
  // needs_password marks an account the teacher created by invitation.
  const { error } = await supabase.auth.updateUser({ password, data: { needs_password: null } });
  if (error) return { error: t[errorKeyFor(error.code)] };

  redirect(`/${locale}/dashboard`);
}

export async function signOut(formData: FormData) {
  const locale = readLocale(formData);
  if (isSupabaseConfigured) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect(`/${locale}`);
}

/** Start "Continue with Google": Supabase sends the student to Google and back to /auth/callback. */
export async function signInWithGoogle(formData: FormData): Promise<void> {
  const locale = readLocale(formData);
  if (!isSupabaseConfigured) redirect(`/${locale}/login`);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${await siteOrigin()}/auth/callback?next=/${locale}/dashboard`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) redirect(`/${locale}/login?error=google`);
  redirect(data.url);
}
