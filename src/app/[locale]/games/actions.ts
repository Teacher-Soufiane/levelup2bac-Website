"use server";

import { createClient } from "@/lib/supabase/server";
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
const GAME_RE = /^[a-z0-9-]{2,40}$/;
const KNOWN: GzError[] = ["not_allowed", "no_questions", "not_pending", "not_active", "not_found", "no_game"];

function failure(error: { message?: string; code?: string } | null): { ok: false; error: GzError } {
  const message = error?.message ?? "";
  // PGRST202 / 42883: the function does not exist yet (the setup SQL was not run).
  if (error?.code === "PGRST202" || error?.code === "42883") return { ok: false, error: "setup" };
  return { ok: false, error: KNOWN.find((c) => message.includes(c)) ?? "server" };
}

export async function getOverview(gameId: string): Promise<GzActionResult<GzOverview>> {
  if (!GAME_RE.test(gameId)) return { ok: false, error: "no_game" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_overview", { p_game: gameId });
  if (error || !data) return failure(error);
  return { ok: true, data: data as GzOverview };
}

const TOPIC_RE = /^[a-z_]{2,40}$/;

const DIALOGUE_RE = /^[a-z0-9-]{3,50}$/;

/** topic / dialogue: the function and the place (conversation) chosen in Talk Town (other games have none). */
export async function startAdventure(
  gameId: string,
  unit: number,
  difficulty: Difficulty,
  restart: boolean,
  topic?: string,
  dialogue?: string,
): Promise<GzActionResult<GzSession>> {
  const u = Math.round(Number(unit));
  if (!GAME_RE.test(gameId)) return { ok: false, error: "no_game" };
  // Unit 0 = all the units of the game.
  if (!(u >= 0 && u <= 10) || !["easy", "medium", "hard"].includes(difficulty)) return { ok: false, error: "server" };
  if (topic !== undefined && !TOPIC_RE.test(topic)) return { ok: false, error: "server" };
  if (dialogue !== undefined && (topic === undefined || !DIALOGUE_RE.test(dialogue))) return { ok: false, error: "server" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_start", {
    p_game: gameId,
    p_unit: u,
    p_difficulty: difficulty,
    p_restart: restart === true,
    // Only sent for Talk Town, so the other games call gz_start exactly as before.
    ...(topic !== undefined ? { p_topic: topic } : {}),
    ...(dialogue !== undefined ? { p_dialogue: dialogue } : {}),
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

export async function submitAnswer(sessionId: string, questionId: string, response: string[], withExample = false): Promise<GzActionResult<GzAnswerResult>> {
  if (!UUID_RE.test(sessionId) || !QUESTION_RE.test(questionId)) return { ok: false, error: "not_found" };
  const clean = (Array.isArray(response) ? response : [])
    .filter((v): v is string => typeof v === "string")
    .slice(0, 5)
    .map((v) => v.slice(0, 300));
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_answer", { p_session: sessionId, p_question: questionId, p_response: clean });
  if (error || !data) return failure(error);
  const result = data as GzAnswerResult;
  if (withExample === true) {
    // The example sentence is only readable once the question is answered.
    const extra = await supabase.rpc("gz_after_answer", { p_session: sessionId, p_question: questionId });
    result.example = (extra.data as { example?: string } | null)?.example ?? null;
  }
  return { ok: true, data: result };
}

export async function getResults(sessionId: string): Promise<GzActionResult<GzResults>> {
  if (!UUID_RE.test(sessionId)) return { ok: false, error: "not_found" };
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_results", { p_session: sessionId });
  if (error || !data) return failure(error);
  return { ok: true, data: data as GzResults };
}
