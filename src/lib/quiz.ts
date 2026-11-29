import "server-only";
import type { Locale } from "@/i18n/config";
import type { SubjectColor } from "./courses";
import { createClient } from "./supabase/server";

export type QuestionType = "single" | "multiple" | "true_false" | "short";
export type Placement = "video" | "quiz";
export type Choice = { id: string; text: string };

/** A question as students receive it: never includes the correct answer. */
export type Question = {
  id: string;
  lesson_id: string;
  placement: Placement;
  at_seconds: number | null;
  position: number;
  type: QuestionType;
  prompt: string;
  options: Choice[];
  explanation: string;
  points: number;
};
/** A question with its answer key, for the admin editor only. */
export type QuestionWithKey = Question & { correct: string[] };

export type LessonProgress = {
  started_at: string;
  last_seen_at: string;
  completed_at: string | null;
  video_position_seconds: number;
  video_watched_seconds: number;
  video_duration_seconds: number | null;
};

const QUESTION_COLUMNS = "id, lesson_id, placement, at_seconds, position, type, prompt, options, explanation, points";

function sortQuestions<T extends Question>(list: T[]) {
  return [...list].sort((a, b) =>
    a.placement !== b.placement
      ? a.placement === "video"
        ? -1
        : 1
      : a.placement === "video"
        ? (a.at_seconds ?? 0) - (b.at_seconds ?? 0) || a.position - b.position
        : a.position - b.position,
  );
}

/** Questions of a lesson, without answers (what students see). */
export async function getLessonQuestions(lessonId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("questions").select(QUESTION_COLUMNS).eq("lesson_id", lessonId);
  return sortQuestions((data ?? []) as Question[]);
}

/** Questions with their answer keys. Row level security returns keys to admins only. */
export async function getQuestionsWithKeys(lessonId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("questions")
    .select(`${QUESTION_COLUMNS}, question_keys(correct)`)
    .eq("lesson_id", lessonId);
  return sortQuestions(
    (data ?? []).map((row) => {
      const key = row.question_keys as unknown as { correct: string[] } | { correct: string[] }[] | null;
      const correct = Array.isArray(key) ? (key[0]?.correct ?? []) : (key?.correct ?? []);
      const { question_keys: _omit, ...rest } = row;
      void _omit;
      return { ...(rest as unknown as Question), correct };
    }),
  );
}

/** The signed-in student's state in one lesson: progress, answered video questions, quiz attempts. */
export async function getMyLessonState(lessonId: string, userId: string, questions: Question[]) {
  const supabase = await createClient();
  const videoIds = questions.filter((q) => q.placement === "video").map((q) => q.id);
  const [{ data: progress }, { data: answered }, { data: attempts }] = await Promise.all([
    supabase
      .from("lesson_progress")
      .select("started_at, last_seen_at, completed_at, video_position_seconds, video_watched_seconds, video_duration_seconds")
      .eq("user_id", userId)
      .eq("lesson_id", lessonId)
      .maybeSingle(),
    videoIds.length
      ? supabase.from("question_responses").select("question_id").eq("user_id", userId).in("question_id", videoIds)
      : Promise.resolve({ data: [] as { question_id: string }[] }),
    supabase.from("quiz_attempts").select("score, max_score").eq("user_id", userId).eq("lesson_id", lessonId),
  ]);
  const list = (attempts ?? []) as { score: number; max_score: number }[];
  const best = list.reduce<{ score: number; max_score: number } | null>(
    (b, a) => (!b || a.score / Math.max(a.max_score, 1) > b.score / Math.max(b.max_score, 1) ? a : b),
    null,
  );
  return {
    progress: (progress as LessonProgress | null) ?? null,
    answeredVideoIds: [...new Set((answered ?? []).map((r) => r.question_id as string))],
    quiz: { attempts: list.length, best },
  };
}

// ---------------------------------------------------------------------------
// Progress reports (a student's own page, and the admin's per-student report)
// ---------------------------------------------------------------------------

export type LessonStatus = "completed" | "in_progress" | "not_started";
export type LessonReport = {
  id: string;
  title: string;
  unitTitle: string;
  hasVideo: boolean;
  status: LessonStatus;
  watchedSeconds: number;
  durationSeconds: number | null;
  lastSeen: string | null;
  quiz: { attempts: number; bestScore: number; maxScore: number } | null;
  video: { correct: number; total: number } | null;
};
export type SubjectReport = {
  id: string;
  title: string;
  color: SubjectColor;
  lessons: LessonReport[];
  completed: number;
};

type TreeRow = {
  id: string;
  title: string;
  color: SubjectColor;
  position: number;
  is_published: boolean;
  units: {
    id: string;
    title: string;
    position: number;
    is_published: boolean;
    lessons: { id: string; title: string; position: number; is_published: boolean; video_id: string | null }[];
  }[];
};

/**
 * Progress of one student across every published lesson. Students can only
 * read their own rows (row level security); admins can read anyone's.
 */
export async function getProgressReport(userId: string) {
  const supabase = await createClient();
  const [{ data: tree }, { data: progress }, { data: attempts }, { data: responses }] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, title, color, position, is_published, units(id, title, position, is_published, lessons(id, title, position, is_published, video_id))")
      .order("position")
      .order("created_at"),
    supabase
      .from("lesson_progress")
      .select("lesson_id, last_seen_at, completed_at, video_watched_seconds, video_duration_seconds")
      .eq("user_id", userId),
    supabase.from("quiz_attempts").select("lesson_id, score, max_score").eq("user_id", userId),
    supabase
      .from("question_responses")
      .select("question_id, is_correct, created_at, questions!inner(lesson_id, placement)")
      .eq("user_id", userId)
      .is("attempt_id", null)
      .order("created_at"),
  ]);

  const progressBy = new Map((progress ?? []).map((p) => [p.lesson_id as string, p]));
  const quizBy = new Map<string, { attempts: number; bestScore: number; maxScore: number }>();
  for (const a of (attempts ?? []) as { lesson_id: string; score: number; max_score: number }[]) {
    const cur = quizBy.get(a.lesson_id);
    const better = !cur || a.score / Math.max(a.max_score, 1) > cur.bestScore / Math.max(cur.maxScore, 1);
    quizBy.set(a.lesson_id, {
      attempts: (cur?.attempts ?? 0) + 1,
      bestScore: better ? a.score : cur!.bestScore,
      maxScore: better ? a.max_score : cur!.maxScore,
    });
  }
  // First answer to each video question counts.
  const videoBy = new Map<string, { correct: number; total: number }>();
  const seen = new Set<string>();
  for (const r of (responses ?? []) as unknown as { question_id: string; is_correct: boolean; questions: { lesson_id: string } }[]) {
    if (seen.has(r.question_id)) continue;
    seen.add(r.question_id);
    const cur = videoBy.get(r.questions.lesson_id) ?? { correct: 0, total: 0 };
    videoBy.set(r.questions.lesson_id, { correct: cur.correct + (r.is_correct ? 1 : 0), total: cur.total + 1 });
  }

  const subjects: SubjectReport[] = ((tree ?? []) as unknown as TreeRow[])
    .filter((s) => s.is_published)
    .map((s) => {
      const lessons = [...(s.units ?? [])]
        .filter((u) => u.is_published)
        .sort((a, b) => a.position - b.position)
        .flatMap((u) =>
          [...(u.lessons ?? [])]
            .filter((l) => l.is_published)
            .sort((a, b) => a.position - b.position)
            .map((l): LessonReport => {
              const p = progressBy.get(l.id);
              return {
                id: l.id,
                title: l.title,
                unitTitle: u.title,
                hasVideo: Boolean(l.video_id),
                status: p?.completed_at ? "completed" : p ? "in_progress" : "not_started",
                watchedSeconds: (p?.video_watched_seconds as number | undefined) ?? 0,
                durationSeconds: (p?.video_duration_seconds as number | null | undefined) ?? null,
                lastSeen: (p?.last_seen_at as string | undefined) ?? null,
                quiz: quizBy.get(l.id) ?? null,
                video: videoBy.get(l.id) ?? null,
              };
            }),
        );
      return { id: s.id, title: s.title, color: s.color, lessons, completed: lessons.filter((l) => l.status === "completed").length };
    })
    .filter((s) => s.lessons.length > 0);

  const all = subjects.flatMap((s) => s.lessons);
  const quizzes = all.flatMap((l) => (l.quiz ? [l.quiz] : []));
  const lastSeen = all.reduce<string | null>((m, l) => (l.lastSeen && (!m || l.lastSeen > m) ? l.lastSeen : m), null);
  return {
    subjects,
    totals: {
      lessons: all.length,
      completed: all.filter((l) => l.status === "completed").length,
      started: all.filter((l) => l.status !== "not_started").length,
      watchedSeconds: all.reduce((n, l) => n + l.watchedSeconds, 0),
      quizAverage: quizzes.length
        ? Math.round((quizzes.reduce((n, q) => n + q.bestScore / Math.max(q.maxScore, 1), 0) / quizzes.length) * 100)
        : null,
      lastSeen,
    },
  };
}

/** Lesson id -> status, for ticks on the course page. */
export async function getMyLessonStatuses(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("lesson_progress").select("lesson_id, completed_at").eq("user_id", userId);
  return new Map((data ?? []).map((r) => [r.lesson_id as string, (r.completed_at ? "completed" : "in_progress") as LessonStatus]));
}

/** "1 h 05 min", "12 min", "40 s". */
export function formatDuration(seconds: number, locale: Locale) {
  const u = locale === "ar" ? { h: "س", m: "د", s: "ث" } : { h: "h", m: "min", s: "s" };
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} ${u.s}`;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h} ${u.h} ${String(m).padStart(2, "0")} ${u.m}` : `${m} ${u.m}`;
}

export function dateTimeFormat(locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Opens (or touches) the signed-in student's progress row when they open a lesson. */
export async function startLesson(lessonId: string) {
  const supabase = await createClient();
  await supabase.rpc("start_lesson", { target_lesson: lessonId });
}
