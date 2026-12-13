/**
 * Bulk Question Creator: the pasted-text format, its parser, and the checks the
 * review screen shows. Pure functions (no React, no database) so they can be
 * tested on their own. The database still checks every question again on save.
 *
 * The parser never guesses: a missing or unclear answer key leaves the correct
 * answer empty and the question is flagged for the teacher to fix.
 */
import { LEVELS, QTYPES, QTYPE_INFO, emptyForm, isQType, type Level, type QType, type QStatus, type QuestionForm } from "./admin";

export type BulkSettings = {
  qtype: QType;
  unit: number;
  area: string;
  difficulty: Level;
  status: QStatus;
  /** For Synonyms / Antonyms when a block does not say which. */
  relation: "synonym" | "antonym";
  placements: { game: string; stage: number }[];
};

/** A note the parser left on a question (e.g. an unclear answer key), tied to a field. */
export type ParseNote = { field: "correct" | "options" | "text" | "type" | "other"; text: string };

export type BulkItem = {
  uid: string;
  form: QuestionForm;
  notes: ParseNote[];
  /** Where it came from, for the teacher: "Question 3 (line 14)", "CSV line 5", "Card 2". */
  origin: string;
};

export type Problem = { code: "text" | "options" | "correct" | "explanation" | "duplicate" | "config"; text: string; blocking: boolean };

const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[\s.!?;,:]+$/, "");

const uid = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

/** Splits a list written on one line: "humour | humor", "humour; humor". */
const splitList = (s: string) =>
  s
    .split(/\s*[|;]\s*/)
    .map((x) => x.trim())
    .filter(Boolean);

// --- The format ------------------------------------------------------------------

/** Labels the parser understands (left of the colon), case and spaces ignored. */
const LABELS: Record<string, Field> = {
  "correct answer": "correct",
  "right answer": "correct",
  correct: "correct",
  answer: "correct",
  key: "correct",
  "also accepted": "also",
  "accepted answers": "also",
  "other answers": "also",
  alternatives: "also",
  "alternative answers": "also",
  "also correct": "also",
  "other orders": "also",
  explanation: "explanation",
  feedback: "explanation",
  why: "explanation",
  example: "example",
  "example sentence": "example",
  difficulty: "difficulty",
  level: "difficulty",
  type: "type",
  root: "root",
  "base word": "root",
  "root word": "root",
  match: "pair",
  definition: "pair",
  meaning: "pair",
  pair: "pair",
  synonym: "synonym",
  antonym: "antonym",
  sentence: "sentence",
  words: "sentence",
  parts: "sentence",
  clue: "clue",
  mask: "mask",
  letters: "mask",
};
type Field = "correct" | "also" | "explanation" | "example" | "difficulty" | "type" | "root" | "pair" | "synonym" | "antonym" | "sentence" | "clue" | "mask";

const START = /^\s*(?:question|q)\s*(\d{0,3})\s*[:.)\-–]\s*(.*)$/i;
const NUMBERED = /^\s*(\d{1,3})\s*[.)]\s+(.+)$/;
const OPTION = /^\s*\(?([a-h])\s*[.)\]:]\s+(.+)$/i;
const LABEL = /^\s*([a-z][a-z ]{0,24}?)\s*:\s*(.*)$/i;

/** Ways of writing a type in the TYPE: line. */
const TYPE_WORDS: Record<string, QType> = Object.fromEntries(
  QTYPES.flatMap((t) => [
    [t, t],
    [t.replace(/_/g, " "), t],
    [QTYPE_INFO[t].label.toLowerCase(), t],
  ]),
);
TYPE_WORDS["mcq"] = "multiple_choice";
TYPE_WORDS["true false"] = "true_false";
TYPE_WORDS["true/false"] = "true_false";
TYPE_WORDS["fill in the blank"] = "fill_blank";
TYPE_WORDS["fill in the blanks"] = "fill_blank";
TYPE_WORDS["synonyms / antonyms"] = "synonym_antonym";
TYPE_WORDS["synonym"] = "synonym_antonym";
TYPE_WORDS["antonym"] = "synonym_antonym";

const TRUE = ["true", "t", "vrai", "yes", "right"];
const FALSE = ["false", "f", "faux", "no", "wrong"];

type Block = {
  number: string;
  line: number;
  text: string[];
  options: { letter: string; text: string; line: number }[];
  fields: Partial<Record<Field, string[]>>;
  unknown: string[];
};

/** The documented example, also used by the "Insert an example" button. */
export const PASTE_EXAMPLE = `QUESTION 1: Choose the synonym of "ambition".
A. Determination to succeed
B. Lack of interest
C. Fear of failure
D. Physical strength
CORRECT ANSWER: A
EXPLANATION: Ambition refers to a strong desire and determination to achieve something.

QUESTION 2: Choose the antonym of "generous".
A. Kind
B. Selfish
C. Helpful
D. Friendly
CORRECT ANSWER: B
EXPLANATION: Selfish describes someone unwilling to share or give.`;

/** What each type needs in the pasted text, for the help panel. */
export const PASTE_HELP: Record<QType, { lines: string[]; example: string }> = {
  multiple_choice: {
    lines: ["QUESTION: the question", "A. / B. / C. … the choices (2 to 6)", "CORRECT ANSWER: the letter"],
    example: `QUESTION 1: Which word means "able to last a long time"?\nA. Sustainable\nB. Disposable\nC. Harmful\nCORRECT ANSWER: A\nEXPLANATION: Sustainable means it can continue without harming the future.`,
  },
  true_false: {
    lines: ["QUESTION: the statement", "CORRECT ANSWER: True or False"],
    example: `QUESTION 1: Recycling reduces waste.\nCORRECT ANSWER: True\nEXPLANATION: Recycled materials do not end up in landfills.`,
  },
  matching: {
    lines: ["QUESTION: the word", "MATCH: its definition"],
    example: `QUESTION 1: renewable\nMATCH: able to be replaced naturally\nEXPLANATION: Solar and wind energy are renewable.`,
  },
  fill_blank: {
    lines: ["QUESTION: the sentence with ___ for the gap", "CORRECT ANSWER: the missing word", "ALSO ACCEPTED: other spellings (optional, separated by |)", "or A. / B. / C. choices with CORRECT ANSWER: the letter"],
    example: `QUESTION 1: We must protect the ___ for future generations.\nCORRECT ANSWER: environment\nEXPLANATION: "The environment" is the natural world around us.`,
  },
  guess_word: {
    lines: ["QUESTION: the definition (the clue)", "CORRECT ANSWER: the word to guess", "MASK: letters shown, with _ for hidden ones (optional)"],
    example: `QUESTION 1: Energy from the sun\nCORRECT ANSWER: solar\nEXPLANATION: Solar comes from the Latin "sol", the sun.`,
  },
  sentence_order: {
    lines: ["QUESTION: the sentence, its parts separated by /", "ALSO CORRECT: another correct order (optional)", "Write the parts in the right order: the game shuffles them."],
    example: `QUESTION 1: We / should / save / water / every day\nEXPLANATION: Subject + modal + verb + object + time.`,
  },
  word_formation: {
    lines: ["QUESTION: the sentence with ___", "ROOT: the word to change", "CORRECT ANSWER: the right form"],
    example: `QUESTION 1: Pollution is a serious ___ problem.\nROOT: environment\nCORRECT ANSWER: environmental\nEXPLANATION: An adjective is needed before the noun "problem".`,
  },
  odd_one_out: {
    lines: ["QUESTION: the instruction", "A. / B. / C. / D. the words", "CORRECT ANSWER: the letter of the odd one"],
    example: `QUESTION 1: Which word does not belong?\nA. solar\nB. wind\nC. coal\nD. hydro\nCORRECT ANSWER: C\nEXPLANATION: Coal is not a renewable energy source.`,
  },
  synonym_antonym: {
    lines: ["QUESTION: the word", "SYNONYM: a word with the same meaning", "or ANTONYM: a word with the opposite meaning"],
    example: `QUESTION 1: generous\nANTONYM: selfish\nEXPLANATION: A selfish person does not like to share.`,
  },
  context_vocab: {
    lines: ["QUESTION: the sentence with ___", "A. / B. / C. the words", "CORRECT ANSWER: the letter"],
    example: `QUESTION 1: Factories must ___ their waste.\nA. reduce\nB. increase\nC. ignore\nCORRECT ANSWER: A\nEXPLANATION: To reduce means to make smaller.`,
  },
};

// --- Parsing ---------------------------------------------------------------------

function splitBlocks(text: string): { blocks: Block[]; before: string[] } {
  const blocks: Block[] = [];
  const before: string[] = [];
  let cur: Block | null = null;
  let last: { kind: "text" } | { kind: "option"; i: number } | { kind: "field"; f: Field } = { kind: "text" };
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  lines.forEach((raw, i) => {
    const line = raw.replace(/\t/g, " ").trimEnd();
    if (!line.trim()) return;
    const start = START.exec(line) ?? NUMBERED.exec(line);
    if (start) {
      cur = { number: start[1] || String(blocks.length + 1), line: i + 1, text: start[2].trim() ? [start[2].trim()] : [], options: [], fields: {}, unknown: [] };
      blocks.push(cur);
      last = { kind: "text" };
      return;
    }
    if (!cur) {
      before.push(line.trim());
      return;
    }
    const opt = OPTION.exec(line);
    if (opt) {
      cur.options.push({ letter: opt[1].toUpperCase(), text: opt[2].trim(), line: i + 1 });
      last = { kind: "option", i: cur.options.length - 1 };
      return;
    }
    const lab = LABEL.exec(line);
    const field = lab ? LABELS[lab[1].trim().toLowerCase().replace(/\s+/g, " ")] : undefined;
    if (lab && field) {
      (cur.fields[field] ??= []).push(lab[2].trim());
      last = { kind: "field", f: field };
      return;
    }
    // A line without a label continues what came just before it.
    const t = line.trim();
    if (last.kind === "text" && cur.options.length === 0) cur.text.push(t);
    else if (last.kind === "option") cur.options[last.i].text += ` ${t}`;
    else if (last.kind === "field" && ["explanation", "example", "pair"].includes(last.f)) {
      const arr = cur.fields[last.f]!;
      arr[arr.length - 1] = `${arr[arr.length - 1]} ${t}`.trim();
    } else cur.unknown.push(t);
  });
  return { blocks, before };
}

/** Reads the answer key of a question with choices. Never guesses: unclear → null + a note. */
function readChoiceKey(b: Block, options: string[], notes: ParseNote[]): number | null {
  const marked = b.options.map((o, i) => (/^\*|\*$|\(correct\)$/i.test(o.text) ? i : -1)).filter((i) => i >= 0);
  const keys = (b.fields.correct ?? []).map((k) => k.trim()).filter(Boolean);
  let fromKey: number | null = null;
  if (keys.length > 1) {
    notes.push({ field: "correct", text: `More than one answer line (${keys.join(" / ")}). Choose the right answer.` });
    return null;
  }
  if (keys.length === 1) {
    const k = keys[0];
    const letters = [...new Set((k.match(/\b[a-h]\b/gi) ?? []).map((x) => x.toUpperCase()))];
    const onlyLetter = /^\(?([a-h])\)?[.)]?$/i.exec(k);
    const letterThenText = /^\(?([a-h])\s*[.)\]:-]\s*(.+)$/i.exec(k);
    const byText = options.map(norm).indexOf(norm(k.replace(/^["“”']|["“”']$/g, "")));
    if (onlyLetter) {
      fromKey = b.options.findIndex((o) => o.letter === onlyLetter[1].toUpperCase());
      if (fromKey < 0) {
        notes.push({ field: "correct", text: `The answer key says ${onlyLetter[1].toUpperCase()}, but there is no choice ${onlyLetter[1].toUpperCase()}. Choose the right answer.` });
        return null;
      }
    } else if (letterThenText) {
      const at = b.options.findIndex((o) => o.letter === letterThenText[1].toUpperCase());
      if (at < 0 || norm(b.options[at].text.replace(/^\*|\*$|\(correct\)$/gi, "")) !== norm(letterThenText[2])) {
        notes.push({ field: "correct", text: `The answer key “${k}” does not match the choices. Choose the right answer.` });
        return null;
      }
      fromKey = at;
    } else if (byText >= 0 && options.filter((o) => norm(o) === norm(k)).length === 1) {
      fromKey = byText;
    } else if (letters.length > 1) {
      notes.push({ field: "correct", text: `The answer key “${k}” names more than one choice. A question has one right answer: choose it.` });
      return null;
    } else {
      notes.push({ field: "correct", text: `The answer key “${k}” is not clear. Write a letter (A, B, C…) or choose the right answer.` });
      return null;
    }
  }
  if (marked.length > 1) {
    notes.push({ field: "correct", text: "More than one choice is marked with *. Choose the right answer." });
    return null;
  }
  if (marked.length === 1 && fromKey !== null && marked[0] !== fromKey) {
    notes.push({ field: "correct", text: "The * mark and the answer line disagree. Choose the right answer." });
    return null;
  }
  return fromKey ?? (marked.length === 1 ? marked[0] : null);
}

/** One block of pasted text → a question form for the chosen type, plus notes. */
function blockToItem(b: Block, s: BulkSettings): BulkItem {
  const notes: ParseNote[] = [];
  const one = (f: Field) => (b.fields[f] ?? []).join(" ").trim();
  let qtype = s.qtype;
  if (b.fields.type?.length) {
    const t = TYPE_WORDS[one("type").toLowerCase().replace(/\s+/g, " ")] ?? (isQType(one("type")) ? (one("type") as QType) : null);
    if (t) qtype = t;
    else notes.push({ field: "type", text: `Unknown type “${one("type")}”: the type chosen in step 1 is used.` });
  }
  const f: QuestionForm = { ...emptyForm(qtype, s.unit), area: s.area, status: s.status, placements: [...s.placements] };
  const lvl = one("difficulty").toLowerCase();
  f.difficulty = (LEVELS as readonly string[]).includes(lvl) ? (lvl as Level) : s.difficulty;
  if (lvl && !(LEVELS as readonly string[]).includes(lvl)) notes.push({ field: "other", text: `Difficulty “${one("difficulty")}” is not easy, medium or hard: ${s.difficulty} is used.` });

  const prompt = b.text.join(" ").replace(/\s+/g, " ").trim();
  const options = b.options.map((o) => o.text.replace(/^\*\s*|\s*\*$|\s*\(correct\)$/gi, "").trim());
  f.explanation = one("explanation");
  const example = one("example");
  if (example) f.media = { example };
  const also = (b.fields.also ?? []).flatMap(splitList);
  const fields = new Set(QTYPE_INFO[qtype].fields);

  if (b.options.length && !fields.has("options")) {
    notes.push({
      field: "type",
      text: `This question has choices (A, B, C…), but ${QTYPE_INFO[qtype].label} questions do not use choices. Change its type, or remove the choices.`,
    });
  }
  // The letters should run A, B, C… without gaps or repeats.
  const letters = b.options.map((o) => o.letter).join("");
  if (b.options.length && letters !== "ABCDEFGH".slice(0, b.options.length)) {
    notes.push({ field: "options", text: `The choices are lettered ${letters.split("").join(", ")}: check that none is missing or repeated.` });
  }

  if (qtype === "true_false") {
    f.prompt = prompt;
    const k = norm(one("correct"));
    const viaOption = /^[a-h]$/.test(k) ? norm(options[b.options.findIndex((o) => o.letter === k.toUpperCase())] ?? "") : k;
    if (TRUE.includes(viaOption)) f.truth = true;
    else if (FALSE.includes(viaOption)) f.truth = false;
    else if (k) notes.push({ field: "correct", text: `The answer “${one("correct")}” is not True or False. Choose the right answer.` });
  } else if (qtype === "matching" || qtype === "synonym_antonym") {
    f.prompt = prompt;
    const syn = one("synonym");
    const ant = one("antonym");
    if (qtype === "synonym_antonym") {
      if (syn && ant) notes.push({ field: "correct", text: "Both SYNONYM and ANTONYM are given. Keep one." });
      f.relation = ant && !syn ? "antonym" : syn && !ant ? "synonym" : s.relation;
      f.pair = syn && !ant ? syn : ant && !syn ? ant : syn && ant ? "" : one("pair") || one("correct");
    } else {
      f.relation = "definition";
      f.pair = one("pair") || one("correct");
    }
  } else if (qtype === "guess_word") {
    f.clue = one("clue") || prompt;
    f.prompt = one("clue") ? prompt : "";
    f.answers = [...splitList(one("correct")), ...also];
    f.mask = one("mask");
  } else if (qtype === "sentence_order") {
    const sentence = one("sentence") || prompt;
    f.prompt = one("sentence") ? prompt : "";
    f.tokens = sentence.includes("/") ? sentence.split("/").map((x) => x.trim()).filter(Boolean) : sentence.split(/\s+/).filter(Boolean);
    f.answers = also;
    if (!sentence.includes("/") && f.tokens.length > 12) notes.push({ field: "other", text: "Long sentence split at every space. Use / to group words into parts." });
  } else {
    f.prompt = prompt;
    if (fields.has("root")) f.root = one("root");
    if (b.options.length && fields.has("options")) {
      f.options = options;
      f.correct = readChoiceKey(b, options, notes);
    } else if (fields.has("answers")) {
      f.answers = [...splitList(one("correct")), ...also];
    } else if (fields.has("options") && one("correct")) {
      notes.push({ field: "options", text: "An answer is given but there are no choices (A, B, C…). Add the choices." });
    }
  }
  if (b.unknown.length) notes.push({ field: "other", text: `Lines not understood: “${b.unknown.slice(0, 2).join("”, “")}”${b.unknown.length > 2 ? "…" : ""}` });
  return { uid: uid(), form: f, notes, origin: `Question ${b.number} (line ${b.line})` };
}

/** Pasted text → questions. Text before the first QUESTION line is reported, not dropped silently. */
export function parsePastedText(text: string, s: BulkSettings): { items: BulkItem[]; notes: string[] } {
  const { blocks, before } = splitBlocks(text);
  const notes: string[] = [];
  if (before.length && blocks.length) notes.push(`${before.length} line${before.length === 1 ? " before the first QUESTION was" : "s before the first QUESTION were"} not read: “${before[0].slice(0, 60)}${before[0].length > 60 ? "…" : ""}”`);
  if (!blocks.length && text.trim()) notes.push("No question found. Start each question with “QUESTION 1:” (or “1.”).");
  return { items: blocks.map((b) => blockToItem(b, s)), notes };
}

/** A blank question card with the shared settings. */
export function blankItem(s: BulkSettings, n: number): BulkItem {
  return { uid: uid(), form: { ...emptyForm(s.qtype, s.unit), difficulty: s.difficulty, area: s.area, status: s.status, placements: [...s.placements], relation: s.qtype === "synonym_antonym" ? s.relation : s.qtype === "matching" ? "definition" : "" }, notes: [], origin: `Card ${n}` };
}

// --- Checks for the review screen ------------------------------------------------

/** Text that identifies a question for duplicate checks inside the batch. */
export function itemKey(f: QuestionForm) {
  const main = f.qtype === "guess_word" ? f.clue : f.qtype === "sentence_order" ? f.tokens.join(" ") : f.prompt;
  return `${f.qtype}|${f.unit}|${norm(main)}${f.qtype === "matching" || f.qtype === "synonym_antonym" ? `|${norm(f.pair)}` : ""}`;
}

/** What is missing or wrong in a question, as the teacher would say it. */
export function localProblems(f: QuestionForm): Problem[] {
  const out: Problem[] = [];
  const fields = new Set(QTYPE_INFO[f.qtype].fields);
  const filled = (xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);
  const opts = filled(f.options);
  const usesOptions = fields.has("options") && (opts.length > 0 || !fields.has("answers"));

  if (f.qtype === "guess_word") {
    if (!f.clue.trim()) out.push({ code: "text", text: "Missing clue (the definition).", blocking: true });
  } else if (f.qtype === "sentence_order") {
    if (filled(f.tokens).length < 2) out.push({ code: "text", text: "Missing sentence: write its parts separated by /.", blocking: true });
  } else if (!f.prompt.trim()) {
    out.push({ code: "text", text: "Missing question text.", blocking: true });
  }

  if (f.qtype === "true_false") {
    if (f.truth === null) out.push({ code: "correct", text: "Missing correct answer: True or False?", blocking: true });
  } else if (f.qtype === "matching" || f.qtype === "synonym_antonym") {
    if (!f.pair.trim()) out.push({ code: "correct", text: f.qtype === "matching" ? "Missing definition to match." : `Missing ${f.relation || "synonym"}.`, blocking: true });
  } else if (usesOptions) {
    if (opts.length < 2) out.push({ code: "options", text: "Missing answer options: give at least 2.", blocking: true });
    if (f.correct === null || !f.options[f.correct]?.trim()) out.push({ code: "correct", text: "Missing correct answer: choose one option.", blocking: true });
  } else if (fields.has("answers") && f.qtype !== "sentence_order") {
    if (!filled(f.answers).length) out.push({ code: "correct", text: "Missing correct answer.", blocking: true });
  }
  if (!f.explanation.trim()) out.push({ code: "explanation", text: "Missing explanation (needed to publish).", blocking: false });
  return out;
}

/** Marks questions that repeat an earlier one in the same batch. */
export function batchDuplicates(items: BulkItem[]): Map<string, number> {
  const seen = new Map<string, number>();
  const dup = new Map<string, number>();
  items.forEach((it, i) => {
    const k = itemKey(it.form);
    if (seen.has(k)) dup.set(it.uid, seen.get(k)! + 1);
    else seen.set(k, i);
  });
  return dup;
}
