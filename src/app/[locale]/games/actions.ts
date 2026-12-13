"use server";

import { createClient } from "@/lib/supabase/server";
import { GAME_ID } from "@/lib/game-zone/lost-treasure";
import type {
  Difficulty,
  GzActionResult,
  GzAnswerResult,
  GzError,
  GzOverview,
  GzResults,
  GzRound,
  GzSession,
} from "@/lib/game-zone/types";

/**
 * Game Zone actions. Each one calls a database function that checks the student,
 * grades on the server, times answers with the server clock and decides the XP.
 * Nothing sent from the browser can set a score, a time or an XP amount.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const QUESTION_RE = /^[a-z0-9-]{3,60}$/;
const KNOWN: GzError[] = ["not_allowed", "no_questions", "not_pending", "not_active", "not_found", "no_game"];

function failure(error: { message?: string; code?: string } | null): { ok: false; error: GzError } {
  const message = error?.message ?? "";
  // PGRST202 / 42883: the function does not exist yet (the setup SQL was not run).
  if (error?.code === "PGRST202" || error?.code === "42883") return { ok: false, error: "setup" };
  return { ok: false, error: KNOWN.find((c) => message.includes(c)) ?? "server" };
}

export async function getOverview(): Promise<GzActionResult<GzOverview>> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_overview", { p_game: GAME_ID });
  if (error || !data) return failure(error);
  return { ok: true, data: data as GzOverview };
}

export async function startAdventure(unit: number, difficulty: Difficulty, restart: boolean): Promise<GzActionResult<GzSession>> {
  const u = Math.round(Number(unit));
  if (!(u >= 1 && u <= 10) || !["easy", "medium", "hard"].includes(difficulty)) return { ok: false, error: "server" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_start", {
    p_game: GAME_ID,
    p_unit: u,
    p_difficulty: difficulty,
    p_restart: restart === true,
  });
  if (error || !data) return failure(error);
  return { ok: true, data: data as GzSession };
}

export async function nextRound(sessionId: string): Promise<GzActionResult<{ session: GzSession; round: GzRound | null }>> {
  if (!UUID_RE.test(sessionId)) return { ok: false, error: "not_found" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_next_round", { p_session: sessionId });
  if (error || !data) return failure(error);
  return { ok: true, data: data as { session: GzSession; round: GzRound | null } };
}

export async function submitAnswer(sessionId: string, questionId: string, response: string[]): Promise<GzActionResult<GzAnswerResult>> {
  if (!UUID_RE.test(sessionId) || !QUESTION_RE.test(questionId)) return { ok: false, error: "not_found" };
  const clean = (Array.isArray(response) ? response : [])
    .filter((v): v is string => typeof v === "string")
    .slice(0, 5)
    .map((v) => v.slice(0, 300));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_answer", { p_session: sessionId, p_question: questionId, p_response: clean });
  if (error || !data) return failure(error);
  return { ok: true, data: data as GzAnswerResult };
}

export async function getResults(sessionId: string): Promise<GzActionResult<GzResults>> {
  if (!UUID_RE.test(sessionId)) return { ok: false, error: "not_found" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_results", { p_session: sessionId });
  if (error || !data) return failure(error);
  return { ok: true, data: data as GzResults };
}
