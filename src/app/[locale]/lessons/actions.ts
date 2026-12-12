"use server";

import { createClient } from "@/lib/supabase/server";

/**
 * Student-side lesson actions. Each one calls a database function that checks
 * the student may see the lesson, grades answers on the server and stores the
 * result, so nothing sent from the browser can fake a score.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function cleanAnswer(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values
    .filter((v): v is string => typeof v === "string")
    .slice(0, 20)
    .map((v) => v.slice(0, 500));
}

export async function recordVideoProgress(lessonId: string, position: number, watchedDelta: number, duration: number) {
  if (!UUID_RE.test(lessonId)) return { ok: false, completed: false };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_video_progress", {
    target_lesson: lessonId,
    position_seconds: Math.max(0, Math.floor(position || 0)),
    watched_delta: Math.max(0, Math.round(watchedDelta || 0)),
    duration_seconds: Math.max(0, Math.round(duration || 0)),
  });
  return { ok: !error, completed: Boolean(data) };
}

export type VideoAnswerResult = { correct: boolean; explanation: string; answer: string[] } | { error: true };

export async function answerVideoQuestion(questionId: string, response: string[]): Promise<VideoAnswerResult> {
  if (!UUID_RE.test(questionId)) return { error: true };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("answer_video_question", {
    target_question: questionId,
    response: cleanAnswer(response),
  });
  if (error || !data) return { error: true };
  const d = data as { correct: boolean; explanation: string; answer: string[] | null };
  return { correct: d.correct, explanation: d.explanation ?? "", answer: d.answer ?? [] };
}

export type QuizResult =
  | { score: number; max_score: number; results: { id: string; correct: boolean; explanation: string }[] }
  | { error: true };

export async function submitQuiz(lessonId: string, responses: Record<string, string[]>): Promise<QuizResult> {
  if (!UUID_RE.test(lessonId)) return { error: true };
  const clean: Record<string, string[]> = {};
  for (const [id, value] of Object.entries(responses ?? {}).slice(0, 200)) {
    if (UUID_RE.test(id)) clean[id] = cleanAnswer(value);
  }
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_quiz", { target_lesson: lessonId, responses: clean });
  if (error || !data) return { error: true };
  const d = data as { score: number; max_score: number; results: { id: string; correct: boolean; explanation: string }[] };
  return { score: d.score, max_score: d.max_score, results: d.results ?? [] };
}

/** Time spent on an activity with no Bunny video and no quiz (capped by the server). */
export async function recordActivityTime(lessonId: string, seconds: number) {
  if (!UUID_RE.test(lessonId)) return { completed: false };
  const supabase = await createClient();
  const { data } = await supabase.rpc("record_activity_time", {
    target_lesson: lessonId,
    seconds_spent: Math.max(0, Math.min(60, Math.round(seconds || 0))),
  });
  return { completed: Boolean(data) };
}
