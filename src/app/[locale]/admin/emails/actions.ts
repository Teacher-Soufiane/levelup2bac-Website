"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EMAIL_KINDS, EMAIL_LOCALES, emailStrings, type EmailKind } from "@/lib/emails/strings";
import type { AdminFormState } from "../actions";

function str(formData: FormData, name: string, max = 5000) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function int(formData: FormData, name: string, min: number, max: number, fallback: number) {
  const n = parseInt(str(formData, name), 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

async function admin(formData: FormData) {
  const v = formData.get("locale");
  const locale: Locale = typeof v === "string" && isLocale(v) ? v : defaultLocale;
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") redirect(`/${locale}/login`);
  return { supabase: await createClient(), t: emailStrings(locale) };
}

function isKind(v: string): v is EmailKind {
  return (EMAIL_KINDS as readonly string[]).includes(v);
}

/** Course settings: end of access (applied to new enrollments) and completion rule. */
export async function updateCoursePolicy(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const id = str(formData, "id", 60);
  const day = str(formData, "access_ends_at", 10);
  // End of the chosen day, Morocco time.
  const endsAt = /^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T23:59:59+01:00` : null;
  const percent = int(formData, "completion_percent", 50, 100, 100);
  const { error } = await supabase.from("subjects").update({ access_ends_at: endsAt, completion_percent: percent }).eq("id", id);
  if (error) return { error: t.error };
  if (endsAt && new Date(endsAt) > new Date() && formData.get("apply_current") === "on") {
    const { error: e2 } = await supabase.from("enrollments").update({ expires_at: endsAt }).eq("subject_id", id).is("expires_at", null);
    if (e2) return { error: t.error };
  }
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function saveEmailSettings(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const language = str(formData, "language", 10);
  const { error } = await supabase
    .from("email_settings")
    .update({
      language: ["ar", "fr", "en", "student"].includes(language) ? language : "ar",
      inactive_days: int(formData, "inactive_days", 2, 60, 7),
      expiry_days: int(formData, "expiry_days", 1, 60, 7),
      daily_limit: int(formData, "daily_limit", 0, 300, 200),
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);
  if (error) return { error: t.error };
  revalidatePath("/", "layout");
  return { saved: true };
}

/** One kind of email: on/off and its text in the three languages. */
export async function saveEmailTemplate(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const kind = str(formData, "kind", 30);
  if (!isKind(kind)) return { error: t.error };
  const rows = EMAIL_LOCALES.map((loc) => ({
    kind,
    locale: loc,
    subject: str(formData, `subject_${loc}`, 200),
    body: str(formData, `body_${loc}`, 5000),
    button: str(formData, `button_${loc}`, 60),
    updated_at: new Date().toISOString(),
  }));
  if (rows.some((r) => !r.subject || !r.body)) return { error: t.error };
  const { error } = await supabase.from("email_templates").upsert(rows, { onConflict: "kind,locale" });
  if (error) return { error: t.error };
  const { data: cur } = await supabase.from("email_settings").select("enabled").maybeSingle();
  const enabled = new Set<string>((cur?.enabled as string[] | null) ?? []);
  if (formData.get("enabled") === "on") enabled.add(kind);
  else enabled.delete(kind);
  const { error: e2 } = await supabase
    .from("email_settings")
    .update({ enabled: EMAIL_KINDS.filter((k) => enabled.has(k)), updated_at: new Date().toISOString() })
    .eq("id", true);
  if (e2) return { error: t.error };
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function saveBrevoKey(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const key = str(formData, "api_key", 200);
  if (!/^xkeysib-[A-Za-z0-9_-]{20,190}$/.test(key)) return { error: t.keyBad };
  const { data, error } = await supabase.rpc("email_set_key", { api_key: key });
  if (error || data !== true) return { error: error ? t.error : t.keyBad };
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function sendTestEmail(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const kind = str(formData, "kind", 30);
  if (!isKind(kind)) return { error: t.error };
  const { data, error } = await supabase.rpc("email_send_test", { email_kind: kind });
  if (error) return { error: t.testFailed };
  if (data === "no_key") return { error: t.testNoKey };
  if (data !== "queued") return { error: t.testFailed };
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function retryFailedEmails(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const { error } = await supabase.rpc("email_retry_failed");
  if (error) return { error: t.error };
  revalidatePath("/", "layout");
  return { saved: true };
}
