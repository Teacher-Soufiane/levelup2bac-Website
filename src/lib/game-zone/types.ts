/**
 * Game Zone types, shared by the server actions and the game screens.
 * These mirror the JSON returned by the gz_* database functions
 * (supabase/migrations/20261224000000_game_zone.sql). Answers never appear here
 * before a question is answered.
 */

export type Difficulty = "easy" | "medium" | "hard";
export const DIFFICULTIES: Difficulty[] = ["easy", "medium", "hard"];

export type QuestionKind = "match" | "letters" | "choice" | "text" | "order";

export type GzSession = {
  id: string;
  game_id: string;
  unit: number;
  difficulty: Difficulty;
  status: "active" | "finished" | "abandoned";
  /** Current stage 1-5; 6 once all five are done. */
  stage: number;
  keys: number;
  score: number;
  xp: number;
  correct: number;
  wrong: number;
  combo: number;
  best_combo: number;
  started_at: string;
  finished_at: string | null;
  stage_need: number;
  stage_correct: number;
  has_pending: boolean;
};

export type GzQuestion = {
  id: string;
  kind: QuestionKind;
  skill: string;
  prompt: string;
  /** The admin's question type (multiple_choice, sentence_order...). */
  qtype?: string;
  payload: { options?: { id: string; text: string }[]; clue?: string; mask?: string; tokens?: string[]; root?: string };
  answered: boolean;
  correct: boolean;
  /** Matching pairs already played: the target they belong to. */
  solved: string | null;
};

export type GzRound = {
  round: number;
  stage: number;
  /** Seconds for the whole round (a whole board in stage 1). */
  time_limit: number;
  questions: GzQuestion[];
  targets: string[] | null;
};

export type GzXp = { correct: number; speed: number; combo: number; stage: number; game: number; total: number };

export type GzAnswerResult = {
  correct: boolean;
  answer: string | null;
  explanation: string;
  points: number;
  fast: boolean;
  combo_hit: boolean;
  xp: GzXp;
  stage_complete: boolean;
  completed_stage: number | null;
  game_complete: boolean;
  new_badges: string[];
  session: GzSession;
};

export type GzMistake = {
  stage: number;
  kind: QuestionKind;
  skill: string;
  prompt: string;
  clue: string | null;
  your_answer: string | null;
  correct_answer: string;
  explanation: string;
};

export type GzResults = {
  session: GzSession;
  seconds: number;
  badges: string[];
  xp_by_reason: Partial<Record<keyof Omit<GzXp, "total">, number>>;
  mistakes: GzMistake[];
};

export type GzHistoryItem = {
  id: string;
  unit: number;
  difficulty: Difficulty;
  score: number;
  xp: number;
  correct: number;
  wrong: number;
  keys: number;
  finished_at: string;
};

export type GzOverview = {
  xp_total: number;
  badges: { badge: string; earned_at: string }[];
  can_play: boolean;
  active: GzSession | null;
  history: GzHistoryItem[];
  /** Published questions per unit ("1" → 120). */
  units: Record<string, number>;
};

export type GzActionResult<T> = { ok: true; data: T } | { ok: false; error: GzError };
export type GzError = "not_allowed" | "no_questions" | "not_pending" | "not_active" | "not_found" | "no_game" | "setup" | "server";
