// Writes the Talk Town starter conversations (talk-town-dialogues.mjs) to
// supabase/migrations/20261230000100_talk_town_dialogues.sql. Every dialogue is saved
// through the dialogue editor's own save (gz_admin_save_dialogue, which builds each
// line with gz_admin_build) in an in-memory database, so the seed holds exactly what
// saving it in Game Admin would store. Stops on any error.
//
//   node scripts/game-zone/build-talk-town-seed.mjs      (batch 1: the starter seed)
//   node scripts/game-zone/build-talk-town-seed.mjs 2    (batch 2: more places)

import { PGlite } from "@electric-sql/pglite";
import { readFileSync, writeFileSync } from "node:fs";
import { talkTownDialogues } from "./talk-town-dialogues.mjs";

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
  "20261225000100_game_admin_2.sql", "20261227000000_game_admin_3.sql", "20261228000000_grammar_battle.sql", "20261230000000_talk_town.sql", "20261231000000_talk_town_places.sql"]) {
  await db.exec(mig(f));
}
await db.exec(`select set_config('request.jwt.claim.sub', '${ADMIN}', false);`);

const BATCH = Number(process.argv[2] ?? 1);
const OUT = { 1: "20261230000100_talk_town_dialogues.sql", 2: "20270101000000_talk_town_more_places.sql" }[BATCH];
if (!OUT) throw new Error("Unknown batch.");
let problems = 0;
const forms = talkTownDialogues(BATCH);
const ids = `array[${forms.map((f) => `'${f.id}'`).join(",")}]`;
for (const form of forms) {
  try {
    await db.query("select public.gz_admin_save_dialogue($1::jsonb)", [JSON.stringify(form)]);
  } catch (e) {
    problems++;
    console.error(`${form.id}: ${e.message}`);
  }
}
if (problems) {
  console.error(`${problems} dialogue(s) have errors: nothing written.`);
  process.exit(1);
}
const q = async (sql) => (await db.query(sql)).rows[0].j;
const dialogues = await q(`select jsonb_agg(to_jsonb(d) - 'created_at' - 'updated_at' order by d.id) j from public.gz_dialogues d where d.id = any(${ids})`);
const lines = await q(`select jsonb_agg(jsonb_build_object('id', q.id, 'unit', q.unit, 'skill', q.skill, 'kind', q.kind, 'qtype', q.qtype,
    'area', q.area, 'difficulty', q.difficulty, 'status', q.status, 'prompt', q.prompt, 'payload', q.payload,
    'explanation', q.explanation, 'is_sample', q.is_sample, 'dialogue_id', q.dialogue_id, 'dialogue_step', q.dialogue_step,
    'key', k.answer) order by q.dialogue_id, q.dialogue_step) j
  from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id where q.dialogue_id = any(${ids})`);
const dj = JSON.stringify(dialogues, null, 1);
const lj = JSON.stringify(lines, null, 1);
if ((dj + lj).includes("$seed$")) throw new Error("A dialogue contains the SQL quote marker.");

const ROLL = (col) => (BATCH === 1 ? `${col} like 'tt-%'` : `${col} = any(${ids})`);
const ABOUT = {
  1: `${dialogues.length} starter conversations (${lines.length} lines),
-- three per function (easy, medium, hard), based on the communicative functions
-- sections of 2BAC national English exams (2008-2017).`,
  2: `${dialogues.length} more conversations (${lines.length} lines) in new places,
-- so the student can practise a function in different places: ${dialogues.map((d) => `${d.topic} at the ${d.place}`).join(", ")}.
-- Run after 20261231000000_talk_town_places.sql.`,
}[BATCH];
writeFileSync(`${repo}/supabase/migrations/${OUT}`, `-- Level UP 2BAC · Talk Town: ${ABOUT}
-- Generated by scripts/game-zone/build-talk-town-seed.mjs: edit talk-town-dialogues.mjs, not this file.
-- Run after 20261230000000_talk_town.sql.
--
-- Additive: every line is a DRAFT marked as sample (students never see drafts); the
-- teacher reviews and publishes the dialogues in Game Admin → Dialogues. A dialogue
-- whose id already exists is skipped with all its lines.
--
-- Rollback (removes only these dialogues while nobody has played them):
--   delete from public.gz_questions q where ${ROLL("q.dialogue_id")} and q.is_sample
--     and not exists (select 1 from public.gz_answers a join public.gz_questions x on x.id = a.question_id where x.dialogue_id = q.dialogue_id);
--   delete from public.gz_dialogues d where ${ROLL("d.id")} and not exists (select 1 from public.gz_questions q where q.dialogue_id = d.id);

create temp table gz_talk_seed_d as
select * from jsonb_to_recordset($seed$${dj}$seed$::jsonb)
  as x(id text, topic text, title text, place text, place_icon text, character text, character_icon text, voice text, intro text, outro text)
where not exists (select 1 from public.gz_dialogues d where d.id = x.id);

create temp table gz_talk_seed_q as
select * from jsonb_to_recordset($seed$${lj}$seed$::jsonb)
  as x(id text, unit smallint, skill text, kind text, qtype text, area text, difficulty text, status text, prompt text,
       payload jsonb, explanation text, is_sample boolean, dialogue_id text, dialogue_step smallint, key jsonb)
where x.dialogue_id in (select id from gz_talk_seed_d)
  and not exists (select 1 from public.gz_questions q where q.id = x.id);

insert into public.gz_dialogues (id, topic, title, place, place_icon, character, character_icon, voice, intro, outro)
select id, topic, title, place, place_icon, character, character_icon, voice, intro, outro from gz_talk_seed_d;

insert into public.gz_questions (id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, is_sample, status, dialogue_id, dialogue_step)
select id, unit, skill, kind, qtype, area, difficulty, prompt, payload, explanation, is_sample, status, dialogue_id, dialogue_step from gz_talk_seed_q;

insert into public.gz_question_keys (question_id, answer)
select id, key from gz_talk_seed_q;

-- Every line goes in the game's conversation stage.
insert into public.gz_game_questions (game_id, stage, question_id, position)
select st.game_id, st.stage, s.id,
       (select coalesce(max(g.position), 0) from public.gz_game_questions g where g.game_id = st.game_id and g.stage = st.stage)
       + row_number() over (partition by st.game_id, st.stage order by s.dialogue_id, s.dialogue_step)
from gz_talk_seed_q s cross join public.gz_stages st
where st.mode = 'dialogue'
on conflict do nothing;

drop table gz_talk_seed_q;
drop table gz_talk_seed_d;
`);
console.log(`Wrote ${OUT}: ${dialogues.length} dialogues, ${lines.length} lines.`);
