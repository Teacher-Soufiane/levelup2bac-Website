"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { liveStrings } from "@/lib/live/strings";
import { moroccoToUtc, utcToMorocco } from "@/lib/live/links";
import type { AdminFormState } from "../actions";

/** Admin > Live: add, edit, copy to next week, delete. Row-level security re-checks the admin role. */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function str(formData: FormData, name: string, max = 2000) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

async function admin(formData: FormData) {
  const v = formData.get("locale");
  const locale: Locale = typeof v === "string" && isLocale(v) ? v : defaultLocale;
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") redirect(`/${locale}/login`);
  return { supabase: await createClient(), t: liveStrings(locale) };
}

function link(v: string) {
  if (!v) return "";
  const withScheme = /^[a-z]+:\/\//i.test(v) ? v : `https://${v}`;
  return /^https:\/\/[^\s]+$/.test(withScheme) ? withScheme : null;
}

/** Morocco date / time text for the reminder email. */
function labels(start: Date) {
  const l = utcToMorocco(start.toISOString());
  const [y, m, d] = l.date.split("-");
  return { date_label: `${d}/${m}/${y}`, time_label: l.time };
}

function done() {
  revalidatePath("/[locale]/admin/live", "page");
  revalidatePath("/[locale]/live", "page");
  revalidatePath("/[locale]/dashboard", "page");
}

export async function saveLive(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const id = str(formData, "id", 60);
  const subject = str(formData, "subject_id", 60);
  const title = str(formData, "title", 200);
  const date = str(formData, "date", 10);
  const time = `${str(formData, "hour", 2)}:${str(formData, "minute", 2)}`;
  if (!title || !date || !UUID_RE.test(subject)) return { error: t.errorRequired };
  const start = moroccoToUtc(date, time);
  if (!start) return { error: t.errorDate };
  const joinUrl = link(str(formData, "join_url", 1000));
  const recordingUrl = link(str(formData, "recording_url", 1000));
  if (joinUrl === null || recordingUrl === null) return { error: t.errorLink };
  // "where" is only on the form once setup 38 is run (the column exists).
  const where = str(formData, "where", 20);
  const duration = Math.min(360, Math.max(10, parseInt(str(formData, "duration", 4), 10) || 60));
  const row = {
    subject_id: subject,
    title,
    description: str(formData, "description", 2000),
    starts_at: start.toISOString(),
    duration_minutes: duration,
    join_url: joinUrl,
    recording_url: recordingUrl,
    audience: str(formData, "audience", 10) === "everyone" ? "everyone" : "enrolled",
    send_reminder: formData.get("send_reminder") === "on",
    is_published: formData.get("is_published") === "on",
    ...labels(start),
    ...(where ? { classroom: where === "classroom" } : {}),
    updated_at: new Date().toISOString(),
  };
  const { error } = UUID_RE.test(id)
    ? await supabase.from("live_sessions").update(row).eq("id", id)
    : await supabase.from("live_sessions").insert(row);
  if (error) return { error: t.error };
  done();
  return { saved: true };
}

/** Same live one week later (same Morocco time), without its recording. */
export async function copyLiveNextWeek(formData: FormData) {
  const { supabase } = await admin(formData);
  const id = str(formData, "id", 60);
  if (!UUID_RE.test(id)) return;
  const { data } = await supabase.from("live_sessions").select("*").eq("id", id).maybeSingle();
  if (!data) return;
  const local = utcToMorocco(data.starts_at as string);
  const d = new Date(`${local.date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 7);
  const start = moroccoToUtc(d.toISOString().slice(0, 10), local.time);
  if (!start) return;
  const yt = /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test((data.join_url as string) ?? "");
  await supabase.from("live_sessions").insert({
    subject_id: data.subject_id,
    title: data.title,
    description: data.description,
    starts_at: start.toISOString(),
    ...labels(start),
    duration_minutes: data.duration_minutes,
    // A YouTube live has a new link each week; Meet / Zoom rooms can stay the same.
    join_url: yt ? "" : data.join_url,
    recording_url: "",
    audience: data.audience,
    send_reminder: data.send_reminder,
    is_published: data.is_published,
    ...(typeof data.classroom === "boolean" ? { classroom: data.classroom } : {}),
  });
  done();
}

export async function deleteLive(formData: FormData) {
  const { supabase } = await admin(formData);
  const id = str(formData, "id", 60);
  if (!UUID_RE.test(id)) return;
  await supabase.from("live_sessions").delete().eq("id", id);
  done();
}

export async function saveLiveReminderHours(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const hours = Math.min(24, Math.max(1, parseInt(str(formData, "hours", 3), 10) || 2));
  const { error } = await supabase.from("email_settings").update({ live_reminder_hours: hours, updated_at: new Date().toISOString() }).eq("id", true);
  if (error) return { error: t.error };
  done();
  return { saved: true };
}
