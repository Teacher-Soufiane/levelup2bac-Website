// Writes the Grammar Battle question seeds from grammar-battle-questions.mjs:
// batch 1 -> 20261228000100_grammar_battle_questions.sql (60 questions),
// batch 2 -> 20261229000000_grammar_battle_questions_2.sql (180 more). Every question goes through the question editor's
// own checks and builder (gz_admin_build) in an in-memory database, so the seed
// holds exactly what saving it in Game Admin would store. Stops on any error.
//
//   node scripts/game-zone/build-grammar-seed.mjs

import { PGlite } from "@electric-sql/pglite";
import { readFileSync, writeFileSync } from "node:fs";
import { grammarBattleForms } from "./grammar-battle-questions.mjs";

const repo = new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const mig = (f) => readFileSync(`${repo}/supabase/migrations/${f}`, "utf8");
const ADMIN = "44444444-4444-4444-4444-444444444444";
const db = new PGlite();
await db.exec(`
create role anon; create role authenticated;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;
create type public.user_role as enum ('student', 'admin');
create table public.profiles (id uuid primary key references auth.users, email text not null, full_name text not null default '',
  role public.user_role not null default 'student', is_active boolean not null default true);
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin'); $$;
create function public.can_view_content() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and (role = 'admin' or is_active)); $$;
create function public.touch_updated_at() returns trigger language plpgsql set search_path = '' as $$ begin new.updated_at := now(); return new; end; $$;
create function public.normalize_answer(value text) returns text language sql immutable set search_path = '' as $$
  select regexp_replace(regexp_replace(lower(btrim(coalesce(value, ''))), '\\s+', ' ', 'g'), '[[:space:].!?;,:]+$', ''); $$;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
insert into auth.users values ('${ADMIN}', 'admin@x');
insert into public.profiles (id, email, role) values ('${ADMIN}', 'admin@x', 'admin');
`);
for (const f of ["20261224000000_game_zone.sql", "20261224000100_game_zone_unit_01_questions.sql", "20261225000010_game_admin.sql",
  "20261225000100_game_admin_2.sql", "20261227000000_game_admin_3.sql", "20261228000000_grammar_battle.sql"]) {
  await db.exec(mig(f));
}
await db.exec(`select set_config('request.jwt.claim.sub', '${ADMIN}', false);`);

const rows = [];
let problems = 0;
for (const form of grammarBattleForms()) {
  const { stage, batch, ...q } = form;
  const b = (await db.query("select public.gz_admin_build($1::jsonb) as b", [JSON.stringify(q)])).rows[0].b;
  if (b.errors.length) {
    problems++;
    console.error(`${q.id}: ${b.errors.join(" | ")}`);
  }
  for (const w of b.warnings) console.warn(`${q.id} (warning): ${w}`);
  rows.push({ ...b.row, key: b.key, stage, batch });
}
if (problems) {
  console.error(`${problems} question(s) have errors: nothing written.`);
  process.exit(1);
}

const seedSql = (list, header, position) => {
  const json = JSON.stringify(list.map((r) => ({ ...r, batch: undefined })), null, 1);
  if (json.includes("$seed$")) throw new Error("A question contains the SQL quote marker.");
  return `${header}

create temp table gz_grammar_seed as
select * from jsonb_to_recordset($seed$${json}$seed$::jsonb)
  as x(id text, unit smallint, qtype text, kind text, skill text, area text, difficulty text, status text,
       prompt text, payload jsonb, explanation text, is_sample boolean, key jsonb, stage smallint)
where not exists (select 1 from public.gz_questions q where q.id = x.id);

insert into public.gz_questions (id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, is_sample, status)
select id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, is_sample, status from gz_grammar_seed;

insert into public.gz_question_keys (question_id, answer)
select id, key from gz_grammar_seed;

insert into public.gz_game_questions (game_id, stage, question_id, position)
select 'grammar-battle', stage, id, ${position}
from gz_grammar_seed
on conflict do nothing;

drop table gz_grammar_seed;
`;
};

const one = rows.filter((r) => r.batch === 1);
const two = rows.filter((r) => r.batch === 2);
writeFileSync(`${repo}/supabase/migrations/20261228000100_grammar_battle_questions.sql`, seedSql(one,
`-- Level UP 2BAC · Grammar Battle: ${one.length} starter Grammar questions (${one.length / 10} per unit),
-- based on 2BAC national English exams (2022 and 2026) and their answer keys.
-- Generated by scripts/game-zone/build-grammar-seed.mjs: edit grammar-battle-questions.mjs, not this file.
-- Run after 20261228000000_grammar_battle.sql.
--
-- Additive: every question is a DRAFT marked as sample (students never see drafts);
-- the teacher reviews and publishes them in Game Admin. Existing questions are not
-- touched: a question id that already exists is skipped.
--
-- Rollback (removes only these questions that are still unanswered):
--   delete from public.gz_questions q where q.id like 'gb-u%' and q.is_sample
--     and not exists (select 1 from public.gz_answers a where a.question_id = q.id);`,
  "row_number() over (partition by stage order by id)"));
writeFileSync(`${repo}/supabase/migrations/20261229000000_grammar_battle_questions_2.sql`, seedSql(two,
`-- Level UP 2BAC · Grammar Battle: ${two.length} more Grammar questions (${two.length / 10} per unit, ids 07-24),
-- based on 2BAC national English exams (2008-2015) and their answer keys.
-- Generated by scripts/game-zone/build-grammar-seed.mjs: edit grammar-battle-questions.mjs, not this file.
-- Run after 20261228000100_grammar_battle_questions.sql.
--
-- Additive: every question is a DRAFT marked as sample (students never see drafts);
-- the teacher reviews and publishes them in Game Admin. Existing questions, and
-- the rounds' current questions, are not touched: a question id that already
-- exists is skipped, and the new ones go after the questions already in a round.
--
-- Rollback (removes only these questions that are still unanswered):
--   delete from public.gz_questions q where q.id ~ '^gb-u[0-9]{2}-(0[7-9]|1[0-9]|2[0-4])$' and q.is_sample
--     and not exists (select 1 from public.gz_answers a where a.question_id = q.id);`,
  `(select coalesce(max(g.position), 0) from public.gz_game_questions g
         where g.game_id = 'grammar-battle' and g.stage = gz_grammar_seed.stage)
       + row_number() over (partition by stage order by id)`));
console.log(`Wrote ${one.length} + ${two.length} questions.`);
