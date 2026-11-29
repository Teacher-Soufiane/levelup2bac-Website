import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { createClient } from "./supabase/server";
import { isSupabaseConfigured } from "./supabase/env";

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
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return null;
  // is_active arrives with the step 2 migration; treat accounts as active until then.
  return { ...(profile as Profile), is_active: (profile as Partial<Profile>).is_active ?? true };
});

export async function requireProfile(locale: Locale) {
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/${locale}/login`);
  return profile;
}

/** Only admins get past this; students are sent to their dashboard. */
export async function requireAdmin(locale: Locale) {
  const profile = await requireProfile(locale);
  if (profile.role !== "admin") redirect(`/${locale}/dashboard`);
  return profile;
}
