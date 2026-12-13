/**
 * Game Admin CSV: one question per row. Lists inside a cell (options, accepted
 * answers, sentence pieces, stages) are separated by " | ".
 * The database (gz_admin_check_questions) is the authority on what is valid;
 * this file only turns cells into the editor's payload and back.
 */
import { LEVELS, QTYPES, isQType, type QuestionForm, type QType } from "./admin";

export const CSV_COLUMNS = [
  "id",
  "unit",
  "type",
  "difficulty",
  "status",
  "area",
  "skill",
  "prompt",
  "options",
  "correct",
  "answers",
  "pair",
  "relation",
  "clue",
  "mask",
  "tokens",
  "root",
  "explanation",
  "stages",
] as const;
type Col = (typeof CSV_COLUMNS)[number];
export type CsvRow = Partial<Record<Col, string>>;

export const CSV_HELP: Record<Col, string> = {
  id: "Leave empty for a new question. Keep the ID to update an existing one.",
  unit: "1 to 10.",
  type: QTYPES.join(", "),
  difficulty: "easy, medium or hard.",
  status: "draft, published or archived. Published needs an explanation.",
  area: "Skill: vocabulary, grammar, functions, reading or writing.",
  skill: "Optional sub-skill, e.g. synonym, definition, collocation.",
  prompt: "The question. Use ___ for the gap in fill-in-the-blank and context questions.",
  options: "Choices, separated by |",
  correct: "The correct choice (its text or its number). For true/false: true or false.",
  answers: "Accepted typed answers, separated by |",
  pair: "Matching / synonym-antonym: the word or definition that goes with the prompt.",
  relation: "definition, synonym or antonym.",
  clue: "Guess the word: the clue.",
  mask: "Guess the word: optional pattern, e.g. a_b___n.",
  tokens: "Sentence ordering: the pieces in the right order, separated by |",
  root: "Word formation: the root word.",
  explanation: "Why the answer is right (students see it after answering).",
  stages: "Optional, e.g. lost-treasure:2 | lost-treasure:5. Empty keeps the current stages.",
};

const SEP = /\s*\|\s*/;
const list = (s: string | undefined) => (s ?? "").split(SEP).map((x) => x.trim()).filter(Boolean);
const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

/** RFC 4180 parser. Detects , ; or tab from the first line (French Excel uses ;). Strips a BOM. */
export function parseCsv(text: string): { header: string[]; rows: string[][]; delimiter: string } {
  const src = text.replace(/^﻿/, "");
  const firstLine = src.split(/\r?\n/, 1)[0] ?? "";
  const counts = [",", ";", "\t"].map((d) => [d, firstLine.split(d).length] as const);
  const delimiter = counts.sort((a, b) => b[1] - a[1])[0][0];
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += c;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === delimiter) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell);
      out.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    out.push(row);
  }
  const [header = [], ...rows] = out;
  return { header: header.map((h) => h.trim().toLowerCase()), rows, delimiter };
}

const esc = (v: string) => (/[",;\r\n|]/.test(v) || /^\s|\s$/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** A CSV file (with a BOM so Excel reads accents and Arabic correctly). */
export function toCsv(rows: CsvRow[]): string {
  const lines = [CSV_COLUMNS.join(","), ...rows.map((r) => CSV_COLUMNS.map((c) => esc(r[c] ?? "")).join(","))];
  return "﻿" + lines.join("\r\n") + "\r\n";
}

const OPTION_TYPES: QType[] = ["multiple_choice", "odd_one_out", "context_vocab", "fill_blank", "word_formation"];

/** A stored question (gz_admin_form) as a CSV row. */
export function formToRow(f: QuestionForm): CsvRow {
  const opts = (f.options ?? []).filter((o) => o.trim());
  const usesOptions = OPTION_TYPES.includes(f.qtype) && opts.length > 0;
  return {
    id: f.id ?? "",
    unit: String(f.unit),
    type: f.qtype,
    difficulty: f.difficulty,
    status: f.status,
    area: f.area,
    skill: f.skill ?? "",
    prompt: f.prompt ?? "",
    options: usesOptions ? opts.join(" | ") : "",
    correct: f.qtype === "true_false" ? (f.truth === null ? "" : String(f.truth)) : usesOptions && f.correct !== null ? (opts[f.correct] ?? "") : "",
    answers: usesOptions ? "" : (f.answers ?? []).filter(Boolean).join(" | "),
    pair: f.pair ?? "",
    relation: f.relation ?? "",
    clue: f.clue ?? "",
    mask: f.mask ?? "",
    tokens: (f.tokens ?? []).filter(Boolean).join(" | "),
    root: f.root ?? "",
    explanation: f.explanation ?? "",
    stages: (f.placements ?? []).map((p) => `${p.game}:${p.stage}`).join(" | "),
  };
}

export type ParsedRow = {
  /** Line number in the file (the header is line 1). */
  line: number;
  payload: Record<string, unknown> | null;
  errors: string[];
  warnings: string[];
  summary: { type: string; unit: string; text: string; id: string; status: string };
};

const TRUE = ["true", "vrai", "t", "yes", "1", "صحيح"];
const FALSE = ["false", "faux", "f", "no", "0", "خطأ"];

/** One CSV row → the payload gz_admin_check_questions / gz_admin_import_questions expect. */
export function rowToPayload(r: CsvRow, line: number): ParsedRow {
  const errors: string[] = [];
  const warnings: string[] = [];
  const get = (c: Col) => (r[c] ?? "").trim();
  const type = get("type").toLowerCase().replace(/[\s/-]+/g, "_");
  const unit = Number(get("unit"));
  const summary = { type, unit: get("unit"), text: get("prompt") || get("clue") || list(get("tokens")).join(" / "), id: get("id"), status: get("status") || "draft" };

  if (!isQType(type)) errors.push(`Unknown type “${get("type")}”. Use one of: ${QTYPES.join(", ")}.`);
  if (!Number.isInteger(unit) || unit < 1 || unit > 10) errors.push(`Unit must be a number from 1 to 10 (found “${get("unit")}”).`);
  const difficulty = (get("difficulty") || "easy").toLowerCase();
  if (!(LEVELS as readonly string[]).includes(difficulty)) errors.push(`Difficulty must be easy, medium or hard (found “${get("difficulty")}”).`);
  const status = (get("status") || "draft").toLowerCase();
  if (!["draft", "published", "archived"].includes(status)) errors.push(`Status must be draft, published or archived (found “${get("status")}”).`);
  if (!get("explanation")) warnings.push("No explanation.");
  if (errors.length || !isQType(type)) return { line, payload: null, errors, warnings, summary };

  const p: Record<string, unknown> = {
    id: get("id") || null,
    qtype: type,
    unit,
    difficulty,
    status,
    area: (get("area") || "vocabulary").toLowerCase(),
    skill: get("skill") || null,
    prompt: get("prompt") || null,
    explanation: get("explanation"),
  };

  const options = list(get("options"));
  const correct = get("correct");
  if (options.length) {
    p.options = options;
    if (!correct) errors.push("The correct choice is missing (column “correct”).");
    else {
      const byText = options.map(norm).indexOf(norm(correct));
      const byNumber = /^\d+$/.test(correct) ? Number(correct) - 1 : -1;
      const matches = options.filter((o) => norm(o) === norm(correct)).length;
      if (matches > 1) errors.push(`The correct choice “${correct}” appears more than once in the options.`);
      else if (byText >= 0) p.correct = byText;
      else if (byNumber >= 0 && byNumber < options.length) p.correct = byNumber;
      else errors.push(`The correct choice “${correct}” is not one of the options.`);
    }
  } else if (correct && type !== "true_false") {
    warnings.push("A correct choice was given without options: it is used as the accepted answer.");
  }

  if (type === "true_false") {
    const c = norm(correct);
    if (TRUE.includes(c)) p.truth = true;
    else if (FALSE.includes(c)) p.truth = false;
    else errors.push("True/false needs “true” or “false” in the column “correct”.");
  }
  const answers = list(get("answers"));
  if (answers.length) p.answers = answers;
  else if (!options.length && correct && type !== "true_false") p.answers = [correct];
  if (get("pair")) p.pair = get("pair");
  if (get("relation")) p.relation = get("relation").toLowerCase();
  else if (type === "matching") p.relation = "definition";
  if (get("clue")) p.clue = get("clue");
  if (get("mask")) p.mask = get("mask");
  const tokens = list(get("tokens"));
  if (tokens.length) p.tokens = tokens;
  if (get("root")) p.root = get("root");

  const stages = list(get("stages"));
  if (stages.length) {
    const placements: { game: string; stage: number }[] = [];
    for (const s of stages) {
      const m = /^([a-z0-9-]{2,40})\s*:\s*([1-5])$/.exec(s.toLowerCase());
      if (m) placements.push({ game: m[1], stage: Number(m[2]) });
      else errors.push(`Stage “${s}” is not valid. Write it as game:stage, e.g. lost-treasure:2.`);
    }
    p.placements = placements;
  }
  return { line, payload: errors.length ? null : p, errors, warnings, summary };
}

/** Header problems: unknown columns are reported, type and unit are required. */
export function checkHeader(header: string[]): { errors: string[]; warnings: string[] } {
  const known = new Set<string>(CSV_COLUMNS);
  const errors: string[] = [];
  const warnings: string[] = [];
  for (const need of ["type", "unit"]) if (!header.includes(need)) errors.push(`The column “${need}” is missing. Start from the template.`);
  const unknown = header.filter((h) => h && !known.has(h));
  if (unknown.length) warnings.push(`These columns are not used and will be ignored: ${unknown.join(", ")}.`);
  const dup = header.filter((h, i) => h && header.indexOf(h) !== i);
  if (dup.length) errors.push(`These columns appear twice: ${[...new Set(dup)].join(", ")}.`);
  return { errors, warnings };
}

/** One example row per type, as drafts in Unit 1. */
export const TEMPLATE_ROWS: CsvRow[] = [
  { unit: "1", type: "multiple_choice", difficulty: "easy", status: "draft", area: "vocabulary", prompt: "A person who is full of energy and enthusiasm is…", options: "lazy | lively | shy", correct: "lively", explanation: "Lively means full of energy." },
  { unit: "1", type: "true_false", difficulty: "easy", status: "draft", area: "vocabulary", prompt: "“Generous” means happy to give to others.", correct: "true", explanation: "A generous person gives freely." },
  { unit: "1", type: "matching", difficulty: "easy", status: "draft", area: "vocabulary", prompt: "ambitious", pair: "having a strong wish to succeed", relation: "definition", explanation: "Ambitious people want to succeed." },
  { unit: "1", type: "fill_blank", difficulty: "medium", status: "draft", area: "vocabulary", prompt: "Young people should ___ their dreams.", answers: "pursue | follow", explanation: "To pursue a dream is to try to achieve it." },
  { unit: "1", type: "guess_word", difficulty: "medium", status: "draft", area: "vocabulary", clue: "The period of life when you are young", answers: "youth", mask: "y___h", explanation: "Youth is the time when you are young." },
  { unit: "1", type: "sentence_order", difficulty: "medium", status: "draft", area: "grammar", tokens: "Young people | are | the future | of the country", explanation: "Subject + verb + complement." },
  { unit: "1", type: "word_formation", difficulty: "hard", status: "draft", area: "vocabulary", prompt: "Her ___ helped her succeed. (determined)", root: "determined", answers: "determination", explanation: "We need a noun after “her”." },
  { unit: "1", type: "odd_one_out", difficulty: "easy", status: "draft", area: "vocabulary", prompt: "Which word does not belong?", options: "creative | talented | gifted | lazy", correct: "lazy", explanation: "The others are positive qualities." },
  { unit: "1", type: "synonym_antonym", difficulty: "medium", status: "draft", area: "vocabulary", prompt: "brave", relation: "antonym", pair: "cowardly", explanation: "Brave is the opposite of cowardly." },
  { unit: "1", type: "context_vocab", difficulty: "hard", status: "draft", area: "vocabulary", prompt: "She showed great ___ by helping her neighbours every week.", options: "commitment | laziness | anger", correct: "commitment", explanation: "Commitment means dedication." },
];
