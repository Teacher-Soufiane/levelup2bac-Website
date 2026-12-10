import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";
import { DEVICE_COOKIE, deviceLabel } from "./device-cookie";

export type Profile = {
  id: string;
  email: string;
  full_name: string;
  role: "student" | "admin";
  locale: Locale;
  is_active: boolean;
  created_at: string;
};

/** The signed-in user's profile, or null. Cached per request. */
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  // getClaims checks the session token locally when the project signs tokens with
  // asymmetric keys (no extra trip to the auth server), else it falls back to getUser.
  const { data: claimsData } = await supabase.auth.getClaims();
  const sub = claimsData?.claims?.sub;
  if (!sub) return null;
  const user = { id: sub };

  const read = () => supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  let { data: profile } = await read();
  if (!profile) {
    // Account without a profile row (e.g. created before the database setup):
    // create it, then read again. Ignored if the repair function isn't installed.
    await supabase.rpc("ensure_my_profile");
    ({ data: profile } = await read());
  }
  if (!profile) return null;
  // is_active arrives with the step 2 migration; treat accounts as active until then.
  return { ...(profile as Profile), is_active: (profile as Partial<Profile>).is_active ?? true };
});

/**
 * Student accounts: at most 2 devices, and only the latest sign-in stays signed
 * in (setup 25). Returns "ok" when the check isn't installed yet. Cached per request.
 */
const deviceGate = cache(async (): Promise<"ok" | "limit" | "replaced"> => {
  const [store, head, supabase] = await Promise.all([cookies(), headers(), createClient()]);
  const { data, error } = await supabase.rpc("device_gate", {
    p_device: store.get(DEVICE_COOKIE)?.value ?? "",
    p_label: deviceLabel(head.get("user-agent")),
  });
  if (error) return "ok";
  return data === "limit" || data === "replaced" ? data : "ok";
});

export async function requireProfile(locale: Locale, { skipDeviceCheck = false } = {}) {
  const profile = await getCurrentProfile();
  // Reaching a page with a session but no readable profile: say so on the
  // sign-in page instead of sending the person back there silently.
  if (!profile) redirect(`/${locale}/login?error=profile`);
  if (!skipDeviceCheck && profile.role !== "admin") {
    const gate = await deviceGate();
    // Signed in on another device after this one: sign this one out.
    if (gate === "replaced") redirect(`/auth/device-signout?locale=${locale}`);
    // A 3rd device: show the student their devices.
    if (gate === "limit") redirect(`/${locale}/devices?blocked=1`);
  }
  return profile;
}

/** Only admins get past this; students are sent to their dashboard. */
export async function requireAdmin(locale: Locale) {
  const profile = await requireProfile(locale);
  if (profile.role !== "admin") redirect(`/${locale}/dashboard`);
  return profile;
}
