import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isMissingSchema } from "@/lib/courses";

export type LiveSession = {
  id: string;
  subject_id: string;
  subject_title: string;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
  audience: "enrolled" | "everyone";
  can_join: boolean;
  join_url: string;
  recording_url: string;
  has_recording: boolean;
};

/** How long before the start the student gets the link / the video. */
export const OPEN_BEFORE_MS = 30 * 60 * 1000;

export type LiveState = "upcoming" | "soon" | "live" | "ended";

export function liveState(s: Pick<LiveSession, "starts_at" | "duration_minutes">, now = Date.now()): LiveState {
  const start = new Date(s.starts_at).getTime();
  const end = start + s.duration_minutes * 60_000;
  if (now >= end) return "ended";
  if (now >= start) return "live";
  if (now >= start - OPEN_BEFORE_MS) return "soon";
  return "upcoming";
}

/** Lives the signed-in user can see (upcoming + last 60 days), or null when setup 35 hasn't been run. */
export async function getLiveSessions(): Promise<LiveSession[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("live_sessions_list");
  if (error) return null;
  return (data ?? []) as LiveSession[];
}

/** The live on now, or else the next one (for the dashboard card). */
export async function getNextLive(): Promise<LiveSession | null> {
  const all = await getLiveSessions();
  if (!all) return null;
  const now = Date.now();
  return all.find((s) => liveState(s, now) !== "ended") ?? null;
}

export type AdminLive = {
  id: string;
  subject_id: string;
  title: string;
  description: string;
  starts_at: string;
  duration_minutes: number;
  join_url: string;
  recording_url: string;
  audience: "enrolled" | "everyone";
  send_reminder: boolean;
  is_published: boolean;
};

/** Admin > Live: every session, newest first, plus the reminder setting. Null when setup 35 hasn't been run. */
export async function getAdminLives() {
  const supabase = await createClient();
  const [lives, settings] = await Promise.all([
    supabase
      .from("live_sessions")
      .select("id, subject_id, title, description, starts_at, duration_minutes, join_url, recording_url, audience, send_reminder, is_published")
      .order("starts_at", { ascending: false })
      .limit(200),
    supabase.from("email_settings").select("live_reminder_hours, enabled").maybeSingle(),
  ]);
  if (isMissingSchema(lives.error) || lives.error) return null;
  return {
    lives: (lives.data ?? []) as AdminLive[],
    reminderHours: Number(settings.data?.live_reminder_hours) || 2,
    reminderOn: ((settings.data?.enabled as string[] | null) ?? []).includes("live_reminder"),
  };
}

/** Lives not over yet (soonest first) and past ones (latest first), at this moment. */
export function splitLives<T extends Pick<LiveSession, "starts_at" | "duration_minutes">>(all: T[], newestFirst = false) {
  const now = Date.now();
  const coming = all.filter((s) => liveState(s, now) !== "ended");
  const past = all.filter((s) => liveState(s, now) === "ended");
  return newestFirst ? { now, coming: coming.reverse(), past } : { now, coming, past: past.reverse() };
}
