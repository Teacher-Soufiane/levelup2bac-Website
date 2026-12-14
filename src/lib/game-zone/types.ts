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
  /** Talk Town: the function (topic) of this visit. */
  topic?: string | null;
  topic_title?: string | null;
  /** Talk Town: the conversation (place) chosen for this visit. */
  dialogue_id?: string | null;
  place?: string | null;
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
  /** The stages this adventure includes (stages without questions are skipped). */
  stage_plan?: number[];
  stages?: GzStageMeta[];
};

export type GzStageMeta = {
  stage: number;
  title: string;
  label: string;
  tagline: string;
  description: string;
  how_to: string[];
  hint_ar: string;
  mode: "board" | "single" | "dialogue";
  need: number;
  is_active?: boolean;
  in_plan?: boolean;
};

export type GzBadgeInfo = { id: string; title: string; description: string; icon: string };

/** A game as the database describes it (gz_overview.game). */
export type GzGameMeta = {
  id: string;
  title: string;
  description: string;
  instructions: string;
  thumbnail_path: string | null;
  is_active: boolean;
  unit_titles: Record<string, string>;
  stages: GzStageMeta[];
  rewards: Partial<Record<"correct" | "speed" | "combo" | "combo_every" | "stage" | "game", number>>;
};

export type GzQuestion = {
  id: string;
  kind: QuestionKind;
  skill: string;
  prompt: string;
  /** The admin's question type (multiple_choice, sentence_order...). */
  qtype?: string;
  payload: { options?: { id: string; text: string }[]; clue?: string; mask?: string; tokens?: string[]; root?: string };
  /** Optional picture and sound (storage paths); has_example: an example sentence comes after answering. */
  media?: { image?: string; audio?: string; has_example?: boolean };
  answered: boolean;
  correct: boolean;
  /** Matching pairs already played: the target they belong to. */
  solved: string | null;
  /** Talk Town: the line's conversation (null for other games). */
  dialogue?: GzDialogueInfo | null;
};

/** A Talk Town conversation as the student sees it while playing one line. */
export type GzDialogueInfo = {
  id: string;
  title: string;
  place: string;
  place_icon: string;
  character: string;
  character_icon: string;
  voice: "female" | "male";
  intro: string;
  outro: string;
  /** This line's number (1, 2, 3…) and how many lines the conversation has. */
  step: number;
  steps: number;
  /** The lines already played in this visit, each with the right reply. */
  history: { npc: string; reply: string; correct: boolean }[];
};

/** A Talk Town function the student can choose. */
export type GzTopic = {
  id: string;
  title: string;
  place: string;
  icon: string;
  description: string;
  /** Conversations ready to play. */
  dialogues: number;
  /** The student has finished a conversation of this function. */
  done: boolean;
  /** Where this function can be practised: one place per ready conversation. */
  places?: GzPlace[];
};

/** One place of a function: a conversation the student can choose. */
export type GzPlace = {
  id: string;
  title: string;
  place: string;
  place_icon: string;
  character: string;
  character_icon: string;
  difficulty: Difficulty;
  lines: number;
  done: boolean;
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
  /** Example sentence of the question, if it has one (read after answering). */
  example?: string | null;
  points: number;
  fast: boolean;
  combo_hit: boolean;
  xp: GzXp;
  stage_complete: boolean;
  completed_stage: number | null;
  game_complete: boolean;
  new_badges: string[];
  new_badge_info?: GzBadgeInfo[];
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
  badge_info?: GzBadgeInfo[];
  xp_by_reason: Partial<Record<keyof Omit<GzXp, "total">, number>>;
  mistakes: GzMistake[];
};

export type GzHistoryItem = {
  id: string;
  unit: number;
  topic?: string | null;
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
  badges: ({ badge: string; earned_at: string } & Partial<Omit<GzBadgeInfo, "id">>)[];
  can_play: boolean;
  active: GzSession | null;
  history: GzHistoryItem[];
  /** Published questions per unit ("1" → 120). */
  units: Record<string, number>;
  /** Talk Town only: the functions to choose from. */
  topics?: GzTopic[] | null;
  /** Null when the game does not exist or is not published. */
  game: GzGameMeta | null;
};

export type GzActionResult<T> = { ok: true; data: T } | { ok: false; error: GzError };
export type GzError = "not_allowed" | "no_questions" | "not_pending" | "not_active" | "not_found" | "no_game" | "setup" | "server";
