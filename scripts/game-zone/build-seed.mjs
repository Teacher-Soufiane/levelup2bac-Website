// Builds the Game Zone question-bank SQL from content/game-zone/unit-XX.json.
//
//   node scripts/game-zone/build-seed.mjs
//
// Checks every question (one clear answer, masks that fit their word, unique ids,
// no two matching targets alike), then writes one SQL file per unit into
// supabase/migrations/. Run that file in Supabase's SQL Editor after the
// game_zone migration. Re-running it updates the questions in place (upsert).

import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const contentDir = join(root, "content", "game-zone");
const SKILLS = {
  match: ["definition", "synonym", "antonym"],
  letters: ["missing_letters", "definition_guess", "riddle", "challenge"],
  choice: ["context", "expression", "word_formation", "collocation", "odd_one_out", "challenge"],
};
const DIFFICULTIES = ["easy", "medium", "hard"];
const OPTION_IDS = ["a", "b", "c", "d", "e"];

const errors = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);
const sql = (s) => `'${String(s).replace(/'/g, "''")}'`;
const json = (v) => `${sql(JSON.stringify(v))}::jsonb`;
const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, " ");

function check(q, seen) {
  const id = q.id ?? "(no id)";
  if (!/^[a-z0-9-]{3,60}$/.test(id)) fail(id, "id must be 3-60 lowercase letters, digits or dashes");
  if (seen.has(id)) fail(id, "duplicate id");
  seen.add(id);
  if (!SKILLS[q.kind]) return fail(id, `unknown kind ${q.kind}`);
  if (!SKILLS[q.kind].includes(q.skill)) fail(id, `skill ${q.skill} does not fit kind ${q.kind}`);
  if (!DIFFICULTIES.includes(q.difficulty)) fail(id, `difficulty must be one of ${DIFFICULTIES.join(", ")}`);
  if (!q.prompt?.trim()) fail(id, "missing prompt");
  if (!q.explanation?.trim()) fail(id, "every question needs an explanation");

  if (q.kind === "match") {
    if (typeof q.answer !== "string" || !q.answer.trim()) fail(id, "match answer must be a text");
    return { payload: {}, answer: [q.answer] };
  }
  if (q.kind === "letters") {
    const words = Array.isArray(q.answer) ? q.answer : [];
    if (!words.length) fail(id, "letters answer must be a list of accepted words");
    if (!q.clue?.trim()) fail(id, "letters questions need a clue");
    const mask = String(q.mask ?? "");
    const main = String(words[0] ?? "").toLowerCase();
    if (mask.length !== main.length) fail(id, `mask "${mask}" and answer "${main}" have different lengths`);
    else if (![...mask].every((c, i) => c === "_" || c === main[i])) fail(id, `mask "${mask}" does not fit "${main}"`);
    else if (!mask.includes("_")) fail(id, "mask hides no letter");
    return { payload: { clue: q.clue, mask }, answer: words };
  }
  // choice
  const opts = Array.isArray(q.options) ? q.options : [];
  if (opts.length < 3 || opts.length > 5) fail(id, "choice questions need 3 to 5 options");
  if (new Set(opts.map(norm)).size !== opts.length) fail(id, "two options are the same");
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= opts.length) fail(id, "answer must be the index of the right option");
  return {
    payload: { options: opts.map((text, i) => ({ id: OPTION_IDS[i], text })) },
    answer: [OPTION_IDS[q.answer] ?? "a"],
  };
}

const files = readdirSync(contentDir).filter((f) => /^unit-\d{2}\.json$/.test(f)).sort();
const outputs = [];
for (const file of files) {
  const bank = JSON.parse(readFileSync(join(contentDir, file), "utf8"));
  const unit = Number(bank.unit);
  if (!(unit >= 1 && unit <= 10)) {
    errors.push(`${file}: unit must be 1-10`);
    continue;
  }
  const seen = new Set();
  const rows = [];
  for (const q of bank.questions ?? []) {
    const built = check(q, seen);
    if (built) rows.push({ q, ...built });
  }
  // Matching boards show several targets at once: they must all be different.
  for (const skill of SKILLS.match) {
    const targets = rows.filter((r) => r.q.kind === "match" && r.q.skill === skill).map((r) => norm(r.answer[0]));
    const dup = targets.find((t, i) => targets.indexOf(t) !== i);
    if (dup) errors.push(`${file}: two ${skill} cards have the same answer "${dup}"`);
  }
  // Enough questions for every stage and difficulty (stage goals: 8, 4, 4, 4, 5).
  const count = (pred) => rows.filter((r) => pred(r.q)).length;
  for (const d of DIFFICULTIES) {
    const needs = [
      ["stage 1 (matching)", (q) => q.kind === "match", 8],
      ["stage 2 (secret code)", (q) => ["missing_letters", "definition_guess", "riddle"].includes(q.skill), 4],
      ["stage 3 (bridge)", (q) => ["context", "expression"].includes(q.skill), 4],
      ["stage 4 (temple)", (q) => ["word_formation", "collocation", "odd_one_out"].includes(q.skill), 4],
      ["stage 5 (guardian)", (q) => q.skill === "challenge", 5],
    ];
    for (const [name, pred, need] of needs) {
      const n = count((q) => pred(q) && q.difficulty === d);
      if (n < need) console.warn(`warning ${file}: only ${n} ${d} questions for ${name} (goal ${need}); other levels will fill in`);
    }
  }

  const ids = rows.map((r) => sql(r.q.id)).join(", ");
  const lines = [
    `-- Level UP 2BAC · Game Zone question bank, unit ${unit} (${bank.topic ?? ""}).`,
    `-- GENERATED from content/game-zone/${file} by scripts/game-zone/build-seed.mjs: edit the JSON, not this file.`,
    bank.sample ? "-- These are SAMPLE questions (is_sample = true): check them before relying on them." : "",
    "-- Run after 20261224000000_game_zone.sql. Safe to run again: questions are updated in place,",
    "-- and questions removed from the JSON are unpublished (kept, so past results stay readable).",
    "",
    "begin;",
    "",
    "insert into public.gz_questions (id, unit, skill, kind, difficulty, prompt, payload, explanation, is_sample, is_published) values",
    rows
      .map(
        ({ q, payload }) =>
          `  (${sql(q.id)}, ${unit}, ${sql(q.skill)}, ${sql(q.kind)}, ${sql(q.difficulty)}, ${sql(q.prompt)}, ${json(payload)}, ${sql(q.explanation)}, ${bank.sample ? "true" : "false"}, true)`,
      )
      .join(",\n"),
    "on conflict (id) do update set unit = excluded.unit, skill = excluded.skill, kind = excluded.kind,",
    "  difficulty = excluded.difficulty, prompt = excluded.prompt, payload = excluded.payload,",
    "  explanation = excluded.explanation, is_sample = excluded.is_sample, is_published = true;",
    "",
    "insert into public.gz_question_keys (question_id, answer) values",
    rows.map(({ q, answer }) => `  (${sql(q.id)}, ${json(answer)})`).join(",\n"),
    "on conflict (question_id) do update set answer = excluded.answer;",
    "",
    `update public.gz_questions set is_published = false where unit = ${unit} and id not in (${ids});`,
    "",
    "commit;",
    "",
  ];
  outputs.push({
    path: join(root, "supabase", "migrations", `20261224${String(unit).padStart(4, "0")}00_game_zone_unit_${String(unit).padStart(2, "0")}_questions.sql`),
    text: lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n"),
    summary: `unit ${unit}: ${rows.length} questions`,
  });
}

if (errors.length) {
  console.error(`Question bank has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}
for (const o of outputs) {
  writeFileSync(o.path, o.text);
  console.log(`wrote ${o.path.replace(root, ".")} (${o.summary})`);
}
