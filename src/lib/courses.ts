import "server-only";
import { createClient } from "./supabase/server";

export type SubjectColor = "navy" | "crimson" | "gold" | "teal" | "violet";
export const SUBJECT_COLORS: SubjectColor[] = ["navy", "crimson", "gold", "teal", "violet"];

export type Subject = {
  id: string;
  title: string;
  description: string;
  color: SubjectColor;
  position: number;
  is_published: boolean;
};
export type Unit = {
  id: string;
  subject_id: string;
  title: string;
  description: string;
  position: number;
  is_published: boolean;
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

export type UnitWithLessons = Unit & { lessons: Pick<Lesson, "id" | "title" | "summary" | "video_id" | "position" | "is_published">[] };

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
  const { data } = await supabase
    .from("subjects")
    .select(
      "id, title, description, color, position, is_published, units(id, subject_id, title, description, position, is_published, lessons(id, title, summary, video_id, position, is_published))",
    )
    .eq("id", subjectId)
    .maybeSingle();
  if (!data) return null;
  const units = ((data.units ?? []) as UnitWithLessons[])
    .map((u) => ({ ...u, lessons: [...(u.lessons ?? [])].sort((a, b) => a.position - b.position) }))
    .sort((a, b) => a.position - b.position);
  return { ...(data as unknown as Subject), units };
}

/** A lesson with its unit, subject, materials, and neighbours for prev/next. */
export async function getLessonPage(lessonId: string) {
  const supabase = await createClient();
  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, unit_id, title, summary, body, video_id, position, is_published, units(id, title, subject_id, subjects(id, title, color))")
    .eq("id", lessonId)
    .maybeSingle();
  if (!lesson) return null;

  const unit = lesson.units as unknown as { id: string; title: string; subject_id: string; subjects: Pick<Subject, "id" | "title" | "color"> };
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
    unit: { id: unit.id, title: unit.title },
    subject: unit.subjects,
    materials: (materials ?? []) as Material[],
    prev: index > 0 ? ordered[index - 1] : null,
    next: index >= 0 && index < ordered.length - 1 ? ordered[index + 1] : null,
  };
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
