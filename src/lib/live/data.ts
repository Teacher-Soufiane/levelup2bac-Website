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
  /** In the site's own classroom (setup 38); missing before it is run. */
  classroom?: boolean;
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
  classroom: boolean;
};

const ADMIN_COLS = "id, subject_id, title, description, starts_at, duration_minutes, join_url, recording_url, audience, send_reminder, is_published";

/** Admin > Live: every session, newest first, plus the reminder setting. Null when setup 35 hasn't been run. */
export async function getAdminLives() {
  const supabase = await createClient();
  const read = (cols: string) => supabase.from("live_sessions").select(cols).order("starts_at", { ascending: false }).limit(200);
  const [first, settings] = await Promise.all([
    read(`${ADMIN_COLS}, classroom`),
    supabase.from("email_settings").select("live_reminder_hours, enabled").maybeSingle(),
  ]);
  // Before setup 38 there is no "classroom" column: read without it.
  const classroomReady = !first.error;
  const lives = classroomReady ? first : await read(ADMIN_COLS);
  if (isMissingSchema(lives.error) || lives.error) return null;
  return {
    classroomReady,
    lives: ((lives.data ?? []) as unknown as AdminLive[]).map((l) => ({ ...l, classroom: Boolean(l.classroom) })),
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

/** Classroom times: students may be in from 30 minutes before the start to 30 minutes after the end. */
export function classroomWindow(s: Pick<LiveSession, "starts_at" | "duration_minutes">) {
  const now = Date.now();
  const start = new Date(s.starts_at).getTime();
  const end = start + s.duration_minutes * 60_000;
  const margin = OPEN_BEFORE_MS;
  return { now, end, open: now >= start - margin && now <= end + margin, closesAt: end + margin };
}
