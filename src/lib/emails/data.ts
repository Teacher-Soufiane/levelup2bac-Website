import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isMissingSchema } from "@/lib/courses";
import type { EmailKind } from "./strings";

/** A course's end of access and completion rule. Null until setup file 26 is run. */
export async function getCoursePolicy(subjectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("subjects").select("access_ends_at, completion_percent").eq("id", subjectId).maybeSingle();
  if (error || !data) return null;
  return {
    accessEndsAt: (data.access_ends_at as string | null) ?? null,
    completionPercent: Math.min(100, Math.max(50, Number(data.completion_percent) || 100)),
  };
}

/** Activities a student must finish for the certificate. */
export function neededForCertificate(total: number, percent: number) {
  return Math.ceil((total * percent) / 100);
}

export type EmailSettings = {
  language: "ar" | "fr" | "en" | "student";
  enabled: EmailKind[];
  inactive_days: number;
  expiry_days: number;
  daily_limit: number;
};
export type EmailTemplate = { kind: EmailKind; locale: "ar" | "fr" | "en"; subject: string; body: string; button: string };
export type EmailLogRow = { id: number; kind: string; to_email: string; to_name: string; subject: string; status: "queued" | "sending" | "sent" | "failed"; error: string; created_at: string; sent_at: string | null };
export type EmailStatus = { key: boolean; cron: boolean; sent_today: number; queued: number; failed_week: number };

/** Everything Admin > Emails shows. Null until setup file 26 is run. */
export async function getEmailAdmin() {
  const supabase = await createClient();
  const [settings, templates, log, status] = await Promise.all([
    supabase.from("email_settings").select("language, enabled, inactive_days, expiry_days, daily_limit").maybeSingle(),
    supabase.from("email_templates").select("kind, locale, subject, body, button"),
    supabase.from("email_log").select("id, kind, to_email, to_name, subject, status, error, created_at, sent_at").order("created_at", { ascending: false }).limit(30),
    supabase.rpc("email_admin_status"),
  ]);
  if (isMissingSchema(settings.error) || !settings.data) return null;
  return {
    settings: settings.data as EmailSettings,
    templates: (templates.data ?? []) as EmailTemplate[],
    log: (log.data ?? []) as EmailLogRow[],
    status: (status.data ?? { key: false, cron: false, sent_today: 0, queued: 0, failed_week: 0 }) as EmailStatus,
  };
}
