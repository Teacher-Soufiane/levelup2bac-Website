import "server-only";
import { createClient } from "./supabase/server";
import { effectiveTopics, type ActivityKind, type Topic } from "./activities";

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

export type OutlineLesson = Pick<Lesson, "id" | "title" | "summary" | "video_id" | "position" | "is_published" | "kind" | "topic" | "video_duration_seconds" | "thumbnail_path"> & {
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
  const { data } = await supabase
    .from("subjects")
    .select("id, title, description, color, position, is_published, units(id, lessons(id))")
    .order("position")
    .order("created_at");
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
export async function getSubjectTree(subjectId: string) {
  const supabase = await createClient();
  // Newest query first; the older ones keep the site working on a database
  // where the latest setup SQL files haven't been run yet.
  const selects = [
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
}

/** A lesson with its unit, subject, materials, and neighbours for prev/next. */
export async function getLessonPage(lessonId: string) {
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
    prev: index > 0 ? ordered[index - 1] : null,
    next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null,
  };
}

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
function withLessonDefaults<T extends { video_id?: string | null; kind?: unknown; topic?: unknown; media_url?: unknown; video_duration_seconds?: unknown; thumbnail_path?: unknown }>(l: T) {
  return {
    ...l,
    kind: (l.kind ?? (l.video_id ? "video" : "text")) as ActivityKind,
    topic: (l.topic ?? null) as Topic | null,
    media_url: (l.media_url ?? "") as string,
    video_duration_seconds: (l.video_duration_seconds ?? null) as number | null,
    thumbnail_path: (l.thumbnail_path ?? null) as string | null,
  };
}

/**
 * Which setup SQL files still need running in Supabase (5, 6, 7), so the admin
 * area can say so instead of failing. Empty when the database is up to date.
 */
export async function missingSetupFiles() {
  const supabase = await createClient();
  const checks: [string, PromiseLike<{ error: { code?: string } | null }>][] = [
    ["5-quizzes-and-progress.sql", supabase.from("questions").select("id").limit(1)],
    ["6-activities.sql", supabase.from("lessons").select("kind").limit(1)],
    ["7-activity-topics.sql", supabase.from("lessons").select("topic").limit(1)],
    ["8-course-page-layout.sql", supabase.from("subjects").select("page_sections").limit(1)],
  ];
  const results = await Promise.all(
    checks.map(async ([file, query]) => {
      const { error } = await query;
      return isMissingSchema(error) ? file : null;
    }),
  );
  return results.filter((f): f is string => Boolean(f));
}
