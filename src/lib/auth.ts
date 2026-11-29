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
    .select("id, email, full_name, role, locale, created_at")
    .eq("id", user.id)
    .single();
  return (profile as Profile | null) ?? null;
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
