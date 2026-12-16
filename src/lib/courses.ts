import { cache } from "react";
import "server-only";
import { createClient } from "./supabase/server";
import { effectiveTopics, type ActivityKind, type Topic } from "./activities";
import { accessOf, lockedActivities, parsePlayer, type CourseAccess, type Navigation } from "./course-settings";

export type SubjectColor = "navy" | "crimson" | "gold" | "teal" | "violet";
export const SUBJECT_COLORS: SubjectColor[] = ["navy", "crimson", "gold", "teal", "violet"];

export type Subject = {
  id: string;
  title: string;
  description: string;
  color: SubjectColor;
  position: number;
  is_published: boolean;
  /** Course page sections; null = default page. */
  page_sections?: unknown;
  /** Course settings (setup file 10); read them with accessOf / parsePlayer. */
  access?: CourseAccess;
  card_image?: string | null;
  player?: unknown;
  navigation?: Navigation;
};
export type Unit = {
  id: string;
  subject_id: string;
  title: string;
  description: string;
  position: number;
  is_published: boolean;
  /** A free sample unit. */
  is_free: boolean;
};

export type Lesson = {
  id: string;
  unit_id: string;
  title: string;
  summary: string;
  body: string;
  video_id: string | null;
  position: number;
  is_published: boolean;
  kind: ActivityKind;
  /** Chosen topic; null = guessed from the title. */
  topic: Topic | null;
  media_url: string;
  video_duration_seconds: number | null;
  /** Card cover image (path in the course image bucket). */
  thumbnail_path?: string | null;
  /** With "prerequisites" navigation: must be completed before the activities after it. */
  is_prerequisite?: boolean;
};
export type Material = {
  id: string;
  lesson_id: string;
  file_name: string;
  storage_path: string;
  size_bytes: number;
  mime_type: string;
  position: number;
};

export type OutlineLesson = Pick<Lesson, "id" | "title" | "summary" | "video_id" | "position" | "is_published" | "kind" | "topic" | "media_url" | "video_duration_seconds" | "thumbnail_path" | "is_prerequisite"> & {
  /** Topic the outline shows (chosen, guessed or inherited). */
  shownTopic: Exclude<Topic, "general"> | null;
  fileCount: number;
  quizCount: number;
};
export type UnitWithLessons = Unit & { lessons: OutlineLesson[] };

/** Card colours for subjects (background, text, accent). */
export const subjectStyles: Record<SubjectColor, { card: string; chip: string; bar: string }> = {
  navy: { card: "bg-navy-800 text-white", chip: "bg-white/15 text-white", bar: "bg-navy-800" },
  crimson: { card: "bg-crimson-600 text-white", chip: "bg-white/15 text-white", bar: "bg-crimson-600" },
  gold: { card: "bg-gold-400 text-navy-950", chip: "bg-navy-950/10 text-navy-950", bar: "bg-gold-400" },
  teal: { card: "bg-teal-700 text-white", chip: "bg-white/15 text-white", bar: "bg-teal-700" },
  violet: { card: "bg-violet-700 text-white", chip: "bg-white/15 text-white", bar: "bg-violet-700" },
};

/**
 * Subjects visible to the signed-in user, with unit and lesson counts.
 * Row level security decides what "visible" means (published only for students).
 */
export async function listSubjects() {
  const supabase = await createClient();
  const list = (select: string) => supabase.from("subjects").select(select).order("position").order("created_at");
  let res = await list("id, title, description, color, position, is_published, access, card_image, units(id, lessons(id))");
  if (isMissingSchema(res.error)) res = await list("id, title, description, color, position, is_published, units(id, lessons(id))");
  const data = res.data as unknown as (Subject & { units: unknown })[] | null;
  return (data ?? []).map((s) => {
    const units = (s.units ?? []) as { id: string; lessons: { id: string }[] }[];
    return {
      ...(s as unknown as Subject),
      unitCount: units.length,
      lessonCount: units.reduce((n, u) => n + (u.lessons?.length ?? 0), 0),
    };
  });
}

/** One subject with its units and lessons in order, or null if not visible. */
export const getSubjectTree = cache(async (subjectId: string) => {
  const supabase = await createClient();
  // Newest query first; the older ones keep the site working on a database
  // where the latest setup SQL files haven't been run yet.
  const selects = [
    "id, title, description, color, position, is_published, page_sections, access, card_image, player, navigation, units(id, subject_id, title, description, position, is_published, is_free, lessons(id, title, summary, video_id, position, is_published, kind, topic, media_url, video_duration_seconds, thumbnail_path, is_prerequisite, lesson_materials(id), questions(placement)))",
    "id, title, description, color, position, is_published, page_sections, units(id, subject_id, title, description, position, is_published, is_free, lessons(id, title, summary, video_id, position, is_published, kind, topic, video_duration_seconds, thumbnail_path, lesson_materials(id), questions(placement)))",
    "id, title, description, color, position, is_published, units(id, subject_id, title, description, position, is_published, is_free, lessons(id, title, summary, video_id, position, is_published, kind, topic, video_duration_seconds, lesson_materials(id), questions(placement)))",
    "id, title, description, color, position, is_published, units(id, subject_id, title, description, position, is_published, is_free, lessons(id, title, summary, video_id, position, is_published, kind, video_duration_seconds, lesson_materials(id), questions(placement)))",
    "id, title, description, color, position, is_published, units(id, subject_id, title, description, position, is_published, lessons(id, title, summary, video_id, position, is_published, lesson_materials(id)))",
  ];
  let data: Record<string, unknown> | null = null;
  for (const select of selects) {
    const res = await supabase.from("subjects").select(select).eq("id", subjectId).maybeSingle();
    if (!res.error) {
      data = res.data as Record<string, unknown> | null;
      break;
    }
    if (!isMissingSchema(res.error)) return null;
  }
  if (!data) return null;
  type RawLesson = Omit<OutlineLesson, "fileCount" | "quizCount" | "shownTopic"> & { lesson_materials: { id: string }[] | null; questions: { placement: string }[] | null };
  const units: UnitWithLessons[] = ((data.units ?? []) as unknown as (Unit & { lessons: RawLesson[] })[])
    .map((u) => {
      const sorted = [...(u.lessons ?? [])].map(withLessonDefaults).sort((a, b) => a.position - b.position);
      const topics = effectiveTopics(sorted);
      return {
        ...u,
        is_free: u.is_free ?? false,
        lessons: sorted.map(({ lesson_materials, questions, ...l }) => ({
          ...l,
          shownTopic: topics.get(l.id) ?? null,
          fileCount: lesson_materials?.length ?? 0,
          quizCount: (questions ?? []).filter((q) => q.placement === "quiz").length,
        })),
      };
    })
    .sort((a, b) => a.position - b.position);
  return { ...(data as unknown as Subject), units };
});

/** A lesson with its unit, subject, materials, and neighbours for prev/next. */
export const getLessonPage = cache(async (lessonId: string) => {
  const supabase = await createClient();
  const selects = [
    "id, unit_id, title, summary, body, video_id, position, is_published, kind, topic, media_url, video_duration_seconds, units(id, title, subject_id, is_free, subjects(id, title, color))",
    "id, unit_id, title, summary, body, video_id, position, is_published, kind, media_url, video_duration_seconds, units(id, title, subject_id, is_free, subjects(id, title, color))",
    "id, unit_id, title, summary, body, video_id, position, is_published, units(id, title, subject_id, subjects(id, title, color))",
  ];
  let raw: Record<string, unknown> | null = null;
  for (const select of selects) {
    const res = await supabase.from("lessons").select(select).eq("id", lessonId).maybeSingle();
    if (!res.error) {
      raw = res.data as Record<string, unknown> | null;
      break;
    }
    if (!isMissingSchema(res.error)) return null;
  }
  const lesson = raw ? withLessonDefaults(raw as { video_id?: string | null; units?: unknown }) : null;
  if (!lesson) return null;

  const unit = lesson.units as unknown as { id: string; title: string; subject_id: string; is_free: boolean; subjects: Pick<Subject, "id" | "title" | "color"> };
  const [{ data: materials }, tree] = await Promise.all([
    supabase
      .from("lesson_materials")
      .select("id, lesson_id, file_name, storage_path, size_bytes, mime_type, position")
      .eq("lesson_id", lessonId)
      .order("position")
      .order("created_at"),
    getSubjectTree(unit.subject_id),
  ]);

  const ordered = (tree?.units ?? []).flatMap((u) => u.lessons.map((l) => ({ ...l, unitTitle: u.title })));
  const index = ordered.findIndex((l) => l.id === lessonId);

  return {
    lesson: lesson as unknown as Lesson,
    unit: { id: unit.id, title: unit.title, is_free: unit.is_free ?? false },
    subject: unit.subjects,
    materials: (materials ?? []) as Material[],
    shownTopic: index >= 0 ? ordered[index].shownTopic : null,
    units: tree?.units ?? [],
    /** Player look and navigation rule chosen in the course settings. */
    player: parsePlayer(tree?.player),
    navigation: (tree?.navigation ?? "free") as Navigation,
    prev: index > 0 ? ordered[index - 1] : null,
    next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null,
  };
});

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export { formatClock } from "./activities";

/** A column or table the code expects is missing: a setup SQL file hasn't been run. */
export function isMissingSchema(error: { code?: string } | null) {
  return Boolean(error && ["42703", "42P01", "PGRST200", "PGRST204", "PGRST205"].includes(error.code ?? ""));
}

/** Fills the step 6/7 columns when they don't exist yet (older database). */
function withLessonDefaults<T extends { video_id?: string | null; kind?: unknown; topic?: unknown; media_url?: unknown; video_duration_seconds?: unknown; thumbnail_path?: unknown; is_prerequisite?: unknown }>(l: T) {
  return {
    ...l,
    kind: (l.kind ?? (l.video_id ? "video" : "text")) as ActivityKind,
    topic: (l.topic ?? null) as Topic | null,
    media_url: (l.media_url ?? "") as string,
    video_duration_seconds: (l.video_duration_seconds ?? null) as number | null,
    thumbnail_path: (l.thumbnail_path ?? null) as string | null,
    is_prerequisite: l.is_prerequisite === true,
  };
}

/**
 * Which setup SQL files still need running in Supabase (5, 6, 7), so the admin
 * area can say so instead of failing. Empty when the database is up to date.
 */
// Once every setup file is in, stop checking on each admin page (per server instance).
let setupComplete = false;

export async function missingSetupFiles() {
  if (setupComplete) return [];
  const supabase = await createClient();
  const checks: [string, PromiseLike<{ error: { code?: string } | null }>][] = [
    ["5-quizzes-and-progress.sql", supabase.from("questions").select("id").limit(1)],
    ["6-activities.sql", supabase.from("lessons").select("kind").limit(1)],
    ["7-activity-topics.sql", supabase.from("lessons").select("topic").limit(1)],
    ["8-course-page-layout.sql", supabase.from("subjects").select("page_sections").limit(1)],
    ["10-course-settings.sql", supabase.from("subjects").select("access").limit(1)],
    ["11-enrollment-and-payments.sql", supabase.from("pricing_options").select("id").limit(1)],
    ["12-certificates.sql", supabase.from("certificates").select("id").limit(1)],
    ["16-cod-note.sql", supabase.from("payment_settings").select("cod_note").limit(1)],
    ["26-access-and-emails.sql", supabase.from("email_settings").select("id").limit(1)],
    ["34-lesson-comments.sql", supabase.from("lesson_comments").select("id").limit(1)],
    ["35-live-sessions.sql", supabase.from("live_sessions").select("id").limit(1)],
    ["36-popups.sql", supabase.from("site_popups").select("id").limit(1)],
    ["37-welcome-tour.sql", supabase.from("welcome_tour").select("id").limit(1)],
  ];
  const results = await Promise.all(
    checks.map(async ([file, query]) => {
      const { error } = await query;
      return isMissingSchema(error) ? file : null;
    }),
  );
  const missing = results.filter((f): f is string => Boolean(f));
  if (missing.length === 0) setupComplete = true;
  return missing;
}

/**
 * Whether the signed-in user may open this course's activities (coming soon:
 * nobody; enrollment closed: only students who had started it). The database
 * enforces the same rule; this is for showing the right message.
 */
export async function canOpenCourse(subject: Pick<Subject, "id" | "is_published" | "access">) {
  const access = accessOf(subject);
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("can_open_course", { target_subject: subject.id });
  return error ? access !== "coming_soon" : data === true;
}

/** Activities the student can't open yet under the course's navigation rule, with what to finish first. */
export function courseLocks(subject: { navigation?: Navigation; units: UnitWithLessons[] }, statuses: Map<string, string>, isAdmin: boolean) {
  if (isAdmin) return new Map<string, { id: string; title: string }>();
  return lockedActivities(
    subject.units.flatMap((u) => u.lessons),
    subject.navigation ?? "free",
    (id) => statuses.get(id) === "completed",
  );
}

/**
 * Activities of the units a student hasn't unlocked yet: title, type, topic,
 * picture and length only (setup file 19), shown with a lock on the course
 * page. Empty on databases where that file hasn't been run.
 */
export async function getLessonPreviews(subjectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("course_lesson_previews", { target_subject: subjectId });
  const byUnit = new Map<string, OutlineLesson[]>();
  if (error || !Array.isArray(data)) return byUnit;
  type Row = { id: string; unit_id: string; title: string; kind: string | null; topic: string | null; thumbnail_path: string | null; video_duration_seconds: number | null; position: number };
  const grouped = new Map<string, Row[]>();
  for (const r of data as Row[]) grouped.set(r.unit_id, [...(grouped.get(r.unit_id) ?? []), r]);
  for (const [unitId, rows] of grouped) {
    const sorted = rows
      .map((r) => withLessonDefaults({ ...r, summary: "", video_id: null, is_published: true, is_prerequisite: false }))
      .sort((a, b) => a.position - b.position);
    const topics = effectiveTopics(sorted);
    byUnit.set(
      unitId,
      sorted.map((l) => ({
        id: l.id,
        title: l.title,
        summary: "",
        media_url: "",
        video_id: null,
        position: l.position,
        is_published: true,
        kind: l.kind,
        topic: l.topic,
        video_duration_seconds: l.video_duration_seconds,
        thumbnail_path: l.thumbnail_path,
        is_prerequisite: false,
        shownTopic: topics.get(l.id) ?? null,
        fileCount: 0,
        quizCount: 0,
      })),
    );
  }
  return byUnit;
}

/**
 * Fills the units a student can't open yet with their activity previews
 * (title, picture…), so every page counts and shows the whole course.
 * Returns the ids of the activities that were added (shown locked).
 */
export async function addLockedPreviews(subject: { id: string; units: UnitWithLessons[] }) {
  const gated = new Set<string>();
  const previews = await getLessonPreviews(subject.id);
  for (const unit of subject.units) {
    if (unit.is_free || unit.lessons.length > 0) continue;
    unit.lessons = previews.get(unit.id) ?? [];
    for (const l of unit.lessons) gated.add(l.id);
  }
  return gated;
}
