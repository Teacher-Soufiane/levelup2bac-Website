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

/** XP, streak and badges shown by a Vocabulary quiz's game layer when it opens. */
export async function getGameState(lessonId: string) {
  if (!UUID_RE.test(lessonId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("game_state", { target_lesson: lessonId });
  if (error) return null;
  return data as Record<string, unknown>;
}

/** A Vocabulary quiz was finished: the database works out the XP (capped, best attempt only). */
export async function awardQuizXp(lessonId: string, result: { correct: number; total: number; bestCombo: number; comboXp: number; score: number }) {
  if (!UUID_RE.test(lessonId)) return null;
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("award_quiz_xp", {
    target_lesson: lessonId,
    correct_answers: n(result?.correct, 60),
    total_answers: n(result?.total, 60),
    best_combo: n(result?.bestCombo, 60),
    combo_xp: n(result?.comboXp, 300),
    quiz_score: Number.isFinite(Number(result?.score)) ? Math.max(0, Math.min(20, Number(result.score))) : null,
  });
  if (error) return null;
  return data as Record<string, unknown>;
}

/** A Functions quiz ("Conversation Quest") was finished: the database works out the XP (capped, best attempt only). */
export async function awardFunctionsXp(
  lessonId: string,
  result: { correct: number; total: number; heartsKept: number; missions: number; boss: boolean; score: number },
) {
  if (!UUID_RE.test(lessonId)) return null;
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("award_functions_xp", {
    target_lesson: lessonId,
    correct_answers: n(result?.correct, 60),
    total_answers: n(result?.total, 60),
    hearts_kept: n(result?.heartsKept, 30),
    mission_count: Math.max(1, n(result?.missions, 10)),
    boss_beaten: result?.boss === true,
    quiz_score: Number.isFinite(Number(result?.score)) ? Math.max(0, Math.min(20, Number(result.score))) : null,
  });
  if (error) return null;
  return data as Record<string, unknown>;
}

/** A Grammar quiz ("Grammar Cup") was finished: the database works out the XP (capped, best attempt only). */
export async function awardGrammarXp(
  lessonId: string,
  result: { correct: number; total: number; hattricks: number; wins: number; score: number },
) {
  if (!UUID_RE.test(lessonId)) return null;
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("award_grammar_xp", {
    target_lesson: lessonId,
    correct_answers: n(result?.correct, 60),
    total_answers: n(result?.total, 60),
    hat_tricks: n(result?.hattricks, 20),
    matches_won: n(result?.wins, 6),
    quiz_score: Number.isFinite(Number(result?.score)) ? Math.max(0, Math.min(20, Number(result.score))) : null,
  });
  if (error) return null;
  return data as Record<string, unknown>;
}

/** A Reading quiz («المفتش») was finished: the database works out the XP (capped, best attempt only). */
export async function awardReadingXp(
  lessonId: string,
  result: { correct: number; total: number; halves: number; instincts: number; score: number },
) {
  if (!UUID_RE.test(lessonId)) return null;
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("award_reading_xp", {
    target_lesson: lessonId,
    correct_answers: n(result?.correct, 60),
    total_answers: n(result?.total, 60),
    half_answers: n(result?.halves, 60),
    instinct_count: n(result?.instincts, 20),
    quiz_score: Number.isFinite(Number(result?.score)) ? Math.max(0, Math.min(20, Number(result.score))) : null,
  });
  if (error) return null;
  return data as Record<string, unknown>;
}

/** A Writing quiz («Followers») was finished: the database works out the XP (capped, best attempt only). */
export async function awardWritingXp(
  lessonId: string,
  result: { correct: number; total: number; halves: number; trends: number; virals: number; posts: number; score: number },
) {
  if (!UUID_RE.test(lessonId)) return null;
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Math.round(Number(v) || 0)));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("award_writing_xp", {
    target_lesson: lessonId,
    correct_answers: n(result?.correct, 60),
    total_answers: n(result?.total, 60),
    half_answers: n(result?.halves, 60),
    trend_count: n(result?.trends, 20),
    viral_posts: n(result?.virals, 10),
    post_count: Math.max(1, n(result?.posts, 10)),
    quiz_score: Number.isFinite(Number(result?.score)) ? Math.max(0, Math.min(20, Number(result.score))) : null,
  });
  if (error) return null;
  return data as Record<string, unknown>;
}
