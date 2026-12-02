import { createClient } from "@/lib/supabase/server";

/** Time zone the school runs in: days in the charts start at midnight in Morocco. */
export const SCHOOL_TZ = "Africa/Casablanca";

export const PERIODS = ["7d", "30d", "90d", "12m"] as const;
export type Period = (typeof PERIODS)[number];
export const isPeriod = (v: unknown): v is Period => PERIODS.includes(v as Period);

export type SeriesKey = "signups" | "revenue" | "sales" | "learners";
export type Bucket = { key: string; start: string };
export type DashboardData = {
  now: number;
  buckets: Bucket[];
  monthly: boolean;
  series: Record<SeriesKey, number[]>;
  totals: { students: number; paying: number; sales30: number; revenue30: number; avgMinutes: number | null; courses: number; publishedCourses: number };
  newUsers: { id: string; name: string; email: string; created_at: string }[];
  events: { kind: EventKind; at: string; userId: string; name: string; detail: string }[];
  online: { id: string; name: string; email: string; at: string; detail: string }[];
};
export type EventKind = "signup" | "enrolled" | "paymentPending" | "paymentApproved" | "completed" | "certificate" | "quiz";

/** "2026-12-02" (day) or "2026-12" (month) in the school's time zone. */
function dayKey(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: SCHOOL_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
}

function makeBuckets(period: Period, now = new Date()): { buckets: Bucket[]; since: Date; monthly: boolean } {
  if (period === "12m") {
    const buckets: Bucket[] = [];
    const [y, m] = dayKey(now).split("-").map(Number);
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(y, m - 1 - i, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      buckets.push({ key, start: `${key}-01` });
    }
    return { buckets, since: new Date(Date.UTC(y, m - 12, 0)), monthly: true };
  }
  const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
  const buckets: Bucket[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKey(new Date(now.getTime() - i * 86400000));
    buckets.push({ key, start: key });
  }
  return { buckets, since: new Date(now.getTime() - (days + 1) * 86400000), monthly: false };
}

const nameOf = (p: { full_name?: string | null; email?: string | null } | null | undefined) => (p?.full_name || p?.email || "").trim();
type Prof = { full_name: string | null; email: string | null } | null;

/** Everything the admin dashboard shows, read with the admin's own rights (RLS). */
export async function getDashboardData(period: Period): Promise<DashboardData> {
  const supabase = await createClient();
  const now = new Date();
  const { buckets, since, monthly } = makeBuckets(period, now);
  const sinceIso = since.toISOString();
  const d30 = new Date(now.getTime() - 30 * 86400000).toISOString();
  const tenMin = new Date(now.getTime() - 10 * 60000).toISOString();

  const [signupsQ, paysQ, enrollQ, activityQ, studentsQ, payingQ, sales30Q, watchQ, coursesQ, newUsersQ, evEnrollQ, evPayQ, evDoneQ, evCertQ, evQuizQ, onlineQ] = await Promise.all([
    supabase.from("profiles").select("created_at").eq("role", "student").gte("created_at", sinceIso).limit(20000),
    supabase.from("payments").select("decided_at, amount_cents").eq("status", "approved").gte("decided_at", sinceIso).limit(20000),
    supabase.from("enrollments").select("created_at").gte("created_at", sinceIso).limit(20000),
    supabase.from("lesson_progress").select("user_id, started_at, last_seen_at, completed_at").gte("last_seen_at", sinceIso).limit(50000),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    supabase.from("payments").select("user_id").eq("status", "approved").limit(20000),
    supabase.from("payments").select("amount_cents").eq("status", "approved").gte("decided_at", d30).limit(20000),
    supabase.from("lesson_progress").select("user_id, video_watched_seconds").gt("video_watched_seconds", 0).limit(50000),
    supabase.from("subjects").select("id, is_published"),
    supabase.from("profiles").select("id, full_name, email, created_at").eq("role", "student").order("created_at", { ascending: false }).limit(6),
    supabase.from("enrollments").select("user_id, created_at, source, subjects(title), profiles(full_name, email)").order("created_at", { ascending: false }).limit(8),
    supabase.from("payments").select("user_id, created_at, decided_at, status, subjects(title), profiles(full_name, email)").order("created_at", { ascending: false }).limit(8),
    supabase.from("lesson_progress").select("user_id, completed_at, lessons(title), profiles(full_name, email)").not("completed_at", "is", null).order("completed_at", { ascending: false }).limit(8),
    supabase.from("certificates").select("user_id, issued_at, subjects(title), profiles(full_name, email)").order("issued_at", { ascending: false }).limit(5),
    supabase.from("quiz_attempts").select("user_id, submitted_at, score, max_score, lessons(title), profiles(full_name, email)").order("submitted_at", { ascending: false }).limit(8),
    supabase.from("lesson_progress").select("user_id, last_seen_at, lessons(title), profiles(full_name, email, role)").gte("last_seen_at", tenMin).order("last_seen_at", { ascending: false }).limit(200),
  ]);

  const index = new Map(buckets.map((b, i) => [b.key, i]));
  const keyOf = (iso: string) => {
    const k = dayKey(new Date(iso));
    return monthly ? k.slice(0, 7) : k;
  };
  const empty = () => buckets.map(() => 0);
  const series: Record<SeriesKey, number[]> = { signups: empty(), revenue: empty(), sales: empty(), learners: empty() };
  const bump = (s: SeriesKey, iso: string | null, by = 1) => {
    if (!iso) return;
    const i = index.get(keyOf(iso));
    if (i !== undefined) series[s][i] += by;
  };
  for (const r of signupsQ.data ?? []) bump("signups", r.created_at);
  for (const r of paysQ.data ?? []) bump("revenue", r.decided_at, (r.amount_cents ?? 0) / 100);
  for (const r of enrollQ.data ?? []) bump("sales", r.created_at);
  // Active learners: distinct students who opened, used or finished an activity in each bucket.
  const seen = buckets.map(() => new Set<string>());
  for (const r of activityQ.data ?? []) {
    for (const iso of [r.started_at, r.last_seen_at, r.completed_at]) {
      if (!iso) continue;
      const i = index.get(keyOf(iso));
      if (i !== undefined) seen[i].add(r.user_id);
    }
  }
  series.learners = seen.map((s) => s.size);

  const watched = new Map<string, number>();
  for (const r of watchQ.data ?? []) watched.set(r.user_id, (watched.get(r.user_id) ?? 0) + (r.video_watched_seconds ?? 0));
  const totalWatched = [...watched.values()].reduce((a, b) => a + b, 0);

  const events: DashboardData["events"] = [];
  const one = <T,>(v: T | T[] | null | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;
  for (const r of newUsersQ.data ?? []) events.push({ kind: "signup", at: r.created_at, userId: r.id, name: nameOf(r), detail: "" });
  for (const r of (evEnrollQ.data ?? []) as unknown as { user_id: string; created_at: string; subjects: { title: string } | null; profiles: Prof }[])
    events.push({ kind: "enrolled", at: r.created_at, userId: r.user_id, name: nameOf(one(r.profiles)), detail: one(r.subjects)?.title ?? "" });
  for (const r of (evPayQ.data ?? []) as unknown as { user_id: string; created_at: string; decided_at: string | null; status: string; subjects: { title: string } | null; profiles: Prof }[]) {
    if (r.status === "approved") events.push({ kind: "paymentApproved", at: r.decided_at ?? r.created_at, userId: r.user_id, name: nameOf(one(r.profiles)), detail: one(r.subjects)?.title ?? "" });
    else if (r.status === "pending") events.push({ kind: "paymentPending", at: r.created_at, userId: r.user_id, name: nameOf(one(r.profiles)), detail: one(r.subjects)?.title ?? "" });
  }
  for (const r of (evDoneQ.data ?? []) as unknown as { user_id: string; completed_at: string; lessons: { title: string } | null; profiles: Prof }[])
    events.push({ kind: "completed", at: r.completed_at, userId: r.user_id, name: nameOf(one(r.profiles)), detail: one(r.lessons)?.title ?? "" });
  for (const r of (evCertQ.data ?? []) as unknown as { user_id: string; issued_at: string; subjects: { title: string } | null; profiles: Prof }[])
    events.push({ kind: "certificate", at: r.issued_at, userId: r.user_id, name: nameOf(one(r.profiles)), detail: one(r.subjects)?.title ?? "" });
  for (const r of (evQuizQ.data ?? []) as unknown as { user_id: string; submitted_at: string; score: number; max_score: number; lessons: { title: string } | null; profiles: Prof }[])
    events.push({ kind: "quiz", at: r.submitted_at, userId: r.user_id, name: nameOf(one(r.profiles)), detail: `${one(r.lessons)?.title ?? ""} · ${r.score}/${r.max_score}` });
  events.sort((a, b) => b.at.localeCompare(a.at));

  const online = new Map<string, DashboardData["online"][number]>();
  for (const r of (onlineQ.data ?? []) as unknown as { user_id: string; last_seen_at: string; lessons: { title: string } | null; profiles: (Prof & { role?: string }) | null }[]) {
    const p = one(r.profiles);
    if (online.has(r.user_id) || p?.role === "admin") continue;
    online.set(r.user_id, { id: r.user_id, name: nameOf(p), email: p?.email ?? "", at: r.last_seen_at, detail: one(r.lessons)?.title ?? "" });
  }

  const courses = coursesQ.data ?? [];
  return {
    now: now.getTime(),
    buckets,
    monthly,
    series,
    totals: {
      students: studentsQ.count ?? 0,
      paying: new Set((payingQ.data ?? []).map((r) => r.user_id)).size,
      sales30: (sales30Q.data ?? []).length,
      revenue30: (sales30Q.data ?? []).reduce((a, r) => a + (r.amount_cents ?? 0), 0) / 100,
      avgMinutes: watched.size ? Math.round(totalWatched / watched.size / 60) : null,
      courses: courses.length,
      publishedCourses: courses.filter((c) => c.is_published).length,
    },
    newUsers: (newUsersQ.data ?? []).map((r) => ({ id: r.id, name: nameOf(r), email: r.email ?? "", created_at: r.created_at })),
    events: events.slice(0, 8),
    online: [...online.values()],
  };
}
