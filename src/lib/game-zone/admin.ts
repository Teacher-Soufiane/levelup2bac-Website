import { supabaseUrl } from "@/lib/supabase/env";
/**
 * Game Admin: shared definitions for the admin screens (client and server).
 * The database (gz_admin_build) is the authority on what is valid; these only
 * decide which fields the editor shows and how things are labelled.
 */

export const QTYPES = [
  "multiple_choice",
  "true_false",
  "matching",
  "fill_blank",
  "guess_word",
  "sentence_order",
  "word_formation",
  "odd_one_out",
  "synonym_antonym",
  "context_vocab",
] as const;
export type QType = (typeof QTYPES)[number];
export const isQType = (v: unknown): v is QType => typeof v === "string" && (QTYPES as readonly string[]).includes(v);

/** The pieces of the question form. Each type shows only the ones it uses. */
export type QField = "prompt" | "options" | "truth" | "pair" | "relation" | "answers" | "clue" | "mask" | "tokens" | "root";

export const QTYPE_INFO: Record<QType, { label: string; icon: string; help: string; fields: QField[]; promptLabel: string; promptHint?: string }> = {
  multiple_choice: {
    label: "Multiple choice",
    icon: "◉",
    help: "A question with 2 to 6 options. Mark the one correct option.",
    fields: ["prompt", "options"],
    promptLabel: "Question",
  },
  true_false: {
    label: "True / False",
    icon: "✓✗",
    help: "Students read a statement and say whether it is true or false.",
    fields: ["prompt", "truth"],
    promptLabel: "Statement",
  },
  matching: {
    label: "Matching",
    icon: "⇄",
    help: "A word and its definition. Words from the same unit are mixed on one board, and students match each word to its definition.",
    fields: ["prompt", "pair"],
    promptLabel: "Word",
  },
  fill_blank: {
    label: "Fill in the blanks",
    icon: "▭",
    help: "A sentence with a blank (___). Students type the answer, or pick it if you add options.",
    fields: ["prompt", "answers", "options"],
    promptLabel: "Sentence with a blank",
    promptHint: "Write ___ (three underscores) where the answer goes.",
  },
  guess_word: {
    label: "Guess the word",
    icon: "🔤",
    help: "Students read a clue and type the hidden word, with some letters shown.",
    fields: ["clue", "answers", "mask"],
    promptLabel: "Instruction (optional)",
  },
  sentence_order: {
    label: "Sentence ordering",
    icon: "↹",
    help: "Students put shuffled words or chunks in the right order. Type the parts in the correct order; the game shuffles them.",
    fields: ["tokens", "answers"],
    promptLabel: "Instruction (optional)",
  },
  word_formation: {
    label: "Word formation",
    icon: "🧩",
    help: "Students change a root word into the right form (decide → decision). They type it, or pick it if you add options.",
    fields: ["prompt", "root", "answers", "options"],
    promptLabel: "Sentence with a blank",
    promptHint: "Write ___ where the new word goes.",
  },
  odd_one_out: {
    label: "Odd one out",
    icon: "🔍",
    help: "3 to 6 words; students find the one that does not belong. Mark the odd word.",
    fields: ["prompt", "options"],
    promptLabel: "Question",
  },
  synonym_antonym: {
    label: "Synonyms / antonyms",
    icon: "≈",
    help: "A word and its synonym or antonym, played on the matching board.",
    fields: ["prompt", "relation", "pair"],
    promptLabel: "Word",
  },
  context_vocab: {
    label: "Contextual vocabulary",
    icon: "📖",
    help: "A sentence with a blank; students choose the word that fits the context.",
    fields: ["prompt", "options"],
    promptLabel: "Sentence with a blank",
    promptHint: "Write ___ where the word goes.",
  },
};

export const STATUSES = ["draft", "published", "archived"] as const;
export type QStatus = (typeof STATUSES)[number];
export const STATUS_INFO: Record<QStatus, { label: string; cls: string }> = {
  draft: { label: "Draft", cls: "bg-gold-100 text-amber-800 ring-gold-300" },
  published: { label: "Published", cls: "bg-teal-50 text-teal-800 ring-teal-200" },
  archived: { label: "Archived", cls: "bg-navy-50 text-muted ring-navy-100" },
};

export const LEVELS = ["easy", "medium", "hard"] as const;
export type Level = (typeof LEVELS)[number];
export const LEVEL_LABEL: Record<string, string> = { easy: "Easy", medium: "Medium", hard: "Hard", mixed: "Mixed" };

/** The game's own sub-skills (the column "skill"), with readable names. */
export const SKILL_NAMES: Record<string, string> = {
  definition: "Definition",
  synonym: "Synonym",
  antonym: "Antonym",
  missing_letters: "Missing letters",
  definition_guess: "Guess from definition",
  riddle: "Riddle",
  challenge: "Final challenge",
  context: "Context",
  expression: "Expression",
  word_formation: "Word formation",
  collocation: "Collocation",
  odd_one_out: "Odd one out",
  multiple_choice: "Multiple choice",
  true_false: "True / False",
  fill_blank: "Fill in the blank",
  sentence_order: "Sentence order",
};

export type QuestionMedia = { image?: string | null; audio?: string | null; example?: string | null };

export const MEDIA_BUCKET = "game-media";
export const IMAGE_EXT = ["jpg", "png", "webp", "gif"];
export const AUDIO_EXT = ["mp3", "m4a", "mp4", "wav", "ogg", "webm"];

/** Path for a new picture or sound of a question: q/<random>.<ext> (the database checks this shape). */
export function newMediaPath(file: File, kind: "image" | "audio") {
  const ext = (file.name.split(".").pop() ?? "").toLowerCase().replace("jpeg", "jpg");
  const ok = kind === "image" ? IMAGE_EXT : AUDIO_EXT;
  if (!ok.includes(ext)) return null;
  return `q/${crypto.randomUUID()}.${ext}`;
}

/** Public address of a picture or sound of a question. */
export function mediaUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${supabaseUrl}/storage/v1/object/public/game-media/${path}`;
}

/** What the editor sends (and what gz_admin_form returns). */
export type QuestionForm = {
  id?: string | null;
  qtype: QType;
  unit: number;
  difficulty: Level;
  area: string;
  status: QStatus;
  prompt: string;
  explanation: string;
  skill?: string | null;
  is_sample?: boolean;
  options: string[];
  correct: number | null;
  answers: string[];
  tokens: string[];
  pair: string;
  relation: "definition" | "synonym" | "antonym" | "";
  truth: boolean | null;
  clue: string;
  mask: string;
  root: string;
  placements: { game: string; stage: number }[];
  /** Optional picture, sound (paths in the game-media bucket) and example sentence. */
  media: QuestionMedia;
  /** Read only: how many answers students gave, and when it last changed. */
  answered?: number;
  updated_at?: string;
};

export function emptyForm(qtype: QType = "multiple_choice", unit = 1): QuestionForm {
  return {
    id: null,
    qtype,
    unit,
    difficulty: "easy",
    area: "vocabulary",
    status: "draft",
    prompt: "",
    explanation: "",
    skill: null,
    options: ["", "", ""],
    correct: null,
    answers: [""],
    tokens: ["", "", ""],
    pair: "",
    relation: qtype === "synonym_antonym" ? "synonym" : qtype === "matching" ? "definition" : "",
    truth: null,
    clue: "",
    mask: "",
    root: "",
    placements: [],
    media: {},
  };
}

/** Fills the gaps in a form from the database so every field is defined. */
export function normalizeForm(raw: Partial<QuestionForm> & { qtype: QType }): QuestionForm {
  const base = emptyForm(raw.qtype, raw.unit ?? 1);
  return {
    ...base,
    ...Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== null && v !== undefined)),
    id: raw.id ?? null,
    options: raw.options?.length ? raw.options : base.options,
    answers: raw.answers?.length ? raw.answers : base.answers,
    tokens: raw.tokens?.length ? raw.tokens : base.tokens,
    correct: raw.correct ?? null,
    truth: raw.truth ?? null,
    relation: (raw.relation as QuestionForm["relation"]) ?? base.relation,
    placements: raw.placements ?? [],
    media: raw.media ?? {},
  } as QuestionForm;
}

/**
 * The fields of a form that its type uses, trimmed, ready for gz_admin_save_question.
 * Fields the type does not use are left out so stale values never reach the database.
 */
export function formPayload(f: QuestionForm) {
  const fields = new Set(QTYPE_INFO[f.qtype].fields);
  const list = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
  const p: Record<string, unknown> = {
    id: f.id || null,
    qtype: f.qtype,
    unit: f.unit,
    difficulty: f.difficulty,
    area: f.area,
    status: f.status,
    explanation: f.explanation.trim(),
    skill: f.skill || null,
    prompt: f.prompt.trim() || null,
    placements: f.placements,
    media: {
      image: f.media?.image || null,
      audio: f.media?.audio || null,
      example: f.media?.example?.trim() || null,
    },
  };
  if (fields.has("options")) {
    // Empty option rows are dropped; the correct index follows its option.
    const kept = f.options.map((o, i) => ({ o: o.trim(), i })).filter((x) => x.o);
    if (kept.length) {
      p.options = kept.map((x) => x.o);
      const at = kept.findIndex((x) => x.i === f.correct);
      p.correct = at >= 0 ? at : null;
    }
  }
  if (fields.has("truth")) p.truth = f.truth;
  if (fields.has("pair")) p.pair = f.pair.trim() || null;
  if (fields.has("relation") || f.qtype === "matching") p.relation = f.relation || null;
  // Typed answers only matter when there are no options.
  if (fields.has("answers") && !(p.options && (f.qtype === "fill_blank" || f.qtype === "word_formation"))) p.answers = list(f.answers);
  if (fields.has("clue")) p.clue = f.clue.trim() || null;
  if (fields.has("mask")) p.mask = f.mask.trim() || null;
  if (fields.has("tokens")) p.tokens = list(f.tokens);
  if (fields.has("root")) p.root = f.root.trim() || null;
  return p;
}

export type BankRow = {
  id: string;
  unit: number;
  qtype: QType;
  skill: string;
  area: string;
  difficulty: Level;
  status: QStatus;
  prompt: string;
  payload: { clue?: string; tokens?: string[]; options?: { id: string; text: string }[] };
  updated_at: string;
  is_sample: boolean;
};

/** One line of text that identifies a question in lists. */
export function questionTitle(q: Pick<BankRow, "qtype" | "prompt" | "payload">) {
  if (q.qtype === "guess_word") return q.payload.clue ?? q.prompt;
  if (q.qtype === "sentence_order") return (q.payload.tokens ?? []).join(" / ") || q.prompt;
  return q.prompt;
}

/** Database error → a sentence for the teacher. */
export function adminMessage(message: string | undefined) {
  const m = message ?? "";
  if (m.includes("not_allowed")) return "Only admins can do this. Sign in again with an admin account.";
  if (m.includes("in_use:")) return m.slice(m.indexOf("in_use:") + 7).trim();
  if (m.includes("invalid:")) return m.slice(m.indexOf("invalid:") + 8).trim();
  if (m.includes("not_found")) return "This item no longer exists. Refresh the page.";
  if (m.includes("gz_admin") && (m.includes("does not exist") || m.includes("Could not find")))
    return "The Game Admin database update has not been run yet.";
  if (m.includes("duplicate key")) return "Something with this ID already exists.";
  if (m.includes("violates foreign key")) return "This is still used elsewhere, so it cannot be changed or removed.";
  if (m.includes("violates check constraint")) return "One of the values is not allowed. Check the form and try again.";
  return "Something went wrong. Nothing was changed; please try again.";
}

/** The Question Bank filters, read from the address bar and checked against fixed lists. */
/** Can a question of this type and skill go in this stage? Board stages take matching types only;
 *  a game set to one skill (Grammar Battle) takes questions of that skill only. */
export function stageTakes(s: { mode: "board" | "single" | "dialogue"; only_area?: string | null }, qtype: string, area: string) {
  if (s.mode === "dialogue") return false; // conversation lines are placed by the dialogue editor
  return (s.mode === "board") === (qtype === "matching" || qtype === "synonym_antonym") && (!s.only_area || s.only_area === area);
}

/** Why a stage cannot take a question (for the greyed-out stage boxes). */
export function stageRefusal(s: { mode: "board" | "single" | "dialogue"; only_area?: string | null }, qtype: string, area: string, areaTitle?: string) {
  if (s.mode === "dialogue") return "Conversation stage: lines are added in Game Admin → Dialogues.";
  if ((s.mode === "board") !== (qtype === "matching" || qtype === "synonym_antonym"))
    return s.mode === "board" ? "Matching board: takes Matching and Synonyms / Antonyms questions only." : "One question at a time: does not take matching-board questions.";
  if (s.only_area && s.only_area !== area) return `This game takes ${areaTitle ?? s.only_area} questions only.`;
  return null;
}

export type BankFilter = {
  q: string;
  unit: number;
  type: string;
  difficulty: string;
  status: string;
  area: string;
  game: string;
  stage: number;
  missing: boolean;
  sort: "updated" | "unit";
};

export function readBankFilter(sp: Record<string, string | string[] | undefined>): BankFilter {
  const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  return {
    // The search text is stripped of characters that mean something in PostgREST filters.
    q: one(sp.q).replace(/[,()%*\\:"]/g, " ").trim().slice(0, 80),
    unit: Math.max(0, Math.min(10, Number(one(sp.unit)) || 0)),
    type: isQType(one(sp.type)) ? one(sp.type) : "",
    difficulty: (LEVELS as readonly string[]).includes(one(sp.difficulty)) ? one(sp.difficulty) : "",
    status: (STATUSES as readonly string[]).includes(one(sp.status)) || one(sp.status) === "all" ? one(sp.status) : "",
    area: /^[a-z_]{2,30}$/.test(one(sp.area)) ? one(sp.area) : "",
    game: /^[a-z0-9-]{2,60}$/.test(one(sp.game)) ? one(sp.game) : "",
    stage: Math.max(0, Math.min(5, Number(one(sp.stage)) || 0)),
    missing: one(sp.missing) === "explanation",
    sort: one(sp.sort) === "unit" ? "unit" : "updated",
  };
}

/** Applies the bank filters to a gz_questions query (the stage filter needs gz_game_questions joined). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- PostgREST builder types differ per select
export function filterBank<Q extends { eq: any; neq: any; or: any }>(query: Q, f: BankFilter): Q {
  let q = query;
  if (f.unit >= 1) q = q.eq("unit", f.unit);
  if (f.type) q = q.eq("qtype", f.type);
  if (f.difficulty) q = q.eq("difficulty", f.difficulty);
  if (f.area) q = q.eq("area", f.area);
  if (f.status && f.status !== "all") q = q.eq("status", f.status);
  else if (!f.status) q = q.neq("status", "archived");
  if (f.missing) q = q.eq("explanation", "");
  if (f.game) q = q.eq("gz_game_questions.game_id", f.game);
  if (f.stage >= 1) q = q.eq("gz_game_questions.stage", f.stage);
  if (f.q) q = q.or(`prompt.ilike.%${f.q}%,id.ilike.%${f.q}%,payload->>clue.ilike.%${f.q}%,explanation.ilike.%${f.q}%`);
  return q;
}
