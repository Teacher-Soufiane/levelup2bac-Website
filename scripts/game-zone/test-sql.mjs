// SQL tests for the Game Zone (no Supabase needed): loads the migrations into an
// in-memory Postgres (PGlite) with small stand-ins for Supabase auth, then plays
// full games as students and checks the rules, the XP and the security rules.
//
//   npm i --no-save @electric-sql/pglite && node scripts/game-zone/test-sql.mjs

import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";

const repo = process.argv[2] ?? new URL("../..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const db = new PGlite();
const A = "11111111-1111-1111-1111-111111111111";
const B = "22222222-2222-2222-2222-222222222222";
const C = "33333333-3333-3333-3333-333333333333"; // deactivated
let failures = 0;
const ok = (cond, msg) => { console.log(`${cond ? "PASS" : "FAIL"} ${msg}`); if (!cond) failures++; };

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
insert into auth.users values ('${A}', 'a@x'), ('${B}', 'b@x'), ('${C}', 'c@x');
insert into public.profiles (id, email, is_active) values ('${A}', 'a@x', true), ('${B}', 'b@x', true), ('${C}', 'c@x', false);
`);
await db.exec(readFileSync(`${repo}/supabase/migrations/20261224000000_game_zone.sql`, "utf8"));
await db.exec(readFileSync(`${repo}/supabase/migrations/20261224000100_game_zone_unit_01_questions.sql`, "utf8"));
// GZ_ONLY_GAME=1 tests the game as first shipped; by default the Game Admin migration is loaded too,
// and the same game tests must still pass (the admin changes must not change how the game plays).
const WITH_ADMIN = process.env.GZ_ONLY_GAME !== "1";
if (WITH_ADMIN) {
  await db.exec(readFileSync(`${repo}/supabase/migrations/20261225000010_game_admin.sql`, "utf8"));
  await db.exec(readFileSync(`${repo}/supabase/migrations/20261225000100_game_admin_2.sql`, "utf8"));
  // Stand-ins for Supabase Storage (the media migration creates a bucket and its rules).
  await db.exec(`create schema if not exists storage;
    create table if not exists storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table if not exists storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
    alter table storage.objects enable row level security;`);
  await db.exec(readFileSync(`${repo}/supabase/migrations/20261227000000_game_admin_3.sql`, "utf8"));
  await db.exec(readFileSync(`${repo}/supabase/migrations/20261228000000_grammar_battle.sql`, "utf8"));
  await db.exec(readFileSync(`${repo}/supabase/migrations/20261230000000_talk_town.sql`, "utf8"));
  await db.exec(readFileSync(`${repo}/supabase/migrations/20261231000000_talk_town_places.sql`, "utf8"));
}
ok(true, `migrations load${WITH_ADMIN ? " (with Game Admin)" : ""}`);

const keys = new Map((await db.query("select question_id, answer from public.gz_question_keys")).rows.map((r) => [r.question_id, r.answer]));
const kinds = new Map((await db.query("select id, kind from public.gz_questions")).rows.map((r) => [r.id, r.kind]));

async function as(user, fn) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${user}', false); set role authenticated;`);
  try { return await fn(); } finally { await db.exec("reset role;"); }
}
const rpc = async (sqlText, params = []) => (await db.query(sqlText, params)).rows[0];
const one = async (sqlText, params = []) => Object.values(await rpc(sqlText, params))[0];
const err = async (p) => { try { await p; return null; } catch (e) { return e.message; } };

async function play(user, difficulty, { restart, wrongEvery = 0 }) {
  return as(user, async () => {
    const s = await one("select public.gz_start('lost-treasure', 1, $1, $2) as j", [difficulty, restart]);
    let n = 0, lastStage = 1, stagesSeen = [], last = null, rounds = 0;
    while (true) {
      const r = await one("select public.gz_next_round($1) as j", [s.id]);
      if (!r.round) break;
      rounds++;
      if (rounds > 200) throw new Error("too many rounds");
      for (const q of r.round.questions) {
        if (q.answered) continue;
        n++;
        const wrong = wrongEvery && n % wrongEvery === 0;
        const key = keys.get(q.id);
        const resp = wrong ? ["zzz-wrong"] : [key[0]];
        if (kinds.get(q.id) === "match") ok(r.round.targets.includes(key[0]), `board ${r.round.round} offers the target for ${q.id}`) || 0;
        last = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, JSON.stringify(resp)]);
        if (last.stage_complete) stagesSeen.push(last.completed_stage);
      }
    }
    return { session: s, last, stagesSeen, answered: n };
  });
}


// --- Student A: easy run with mistakes ------------------------------------
const run1 = await play(A, "easy", { restart: false, wrongEvery: 4 });
const s1 = run1.last.session;
ok(run1.last.game_complete && s1.status === "finished", "A finishes the game even with mistakes");
ok(JSON.stringify(run1.stagesSeen) === "[1,2,3,4,5]", `stages close in order (${run1.stagesSeen})`);
ok(s1.keys === 5, "5 keys collected");
ok(s1.wrong > 0 && s1.correct > 0, `counts: ${s1.correct} correct, ${s1.wrong} wrong`);
const ledger1 = await as(A, () => one("select coalesce(sum(amount),0)::int as n from public.gz_xp_events where session_id = $1", [s1.id]));
ok(ledger1 === s1.xp, `session XP (${s1.xp}) equals the ledger (${ledger1})`);
ok(s1.score >= s1.xp, `score ${s1.score} >= XP ${s1.xp} (first run: equal unless repeats)`);
const stageXp = await as(A, () => one("select count(*)::int from public.gz_xp_events where session_id = $1 and reason = 'stage'", [s1.id]));
ok(stageXp === 5, "+20 XP for each of the 5 stages");
const gameXp = await as(A, () => one("select count(*)::int from public.gz_xp_events where session_id = $1 and reason = 'game'", [s1.id]));
ok(gameXp === 1, "+50 XP once for finishing");
const badgesA = (await as(A, () => db.query("select badge from public.gz_badges"))).rows.map((r) => r.badge);
ok(badgesA.includes("treasure_hunter") && !badgesA.includes("perfect_explorer"), `badges after a run with mistakes: ${badgesA}`);

const res = await as(A, () => one("select public.gz_results($1) as j", [s1.id]));
ok(res.mistakes.length === s1.wrong, `results list every mistake (${res.mistakes.length})`);
ok(res.mistakes.every((m) => m.correct_answer && m.explanation), "each mistake has the right answer and an explanation");
ok(res.mistakes.some((m) => m.kind === "choice" && !/^[a-e]$/.test(m.correct_answer)), "choice answers are shown as text, not option letters");

// --- Replay: perfect run gives no XP twice ---------------------------------
const run2 = await play(A, "easy", { restart: true });
const s2 = run2.last.session;
ok(s2.wrong === 0 && run2.last.new_badges.includes("perfect_explorer"), "perfect replay earns the Perfect badge");
ok(s2.xp < s2.score, `replay XP (${s2.xp}) is only what was not earned before (score ${s2.score})`);
const dup = await as(A, () => one("select count(*)::int from (select reason, ref from public.gz_xp_events group by 1,2 having count(*) > 1) x"));
ok(dup === 0, "no reward recorded twice");
const run3 = await play(A, "easy", { restart: true });
const s3 = run3.last.session.id;
const repeatXp = await as(A, () => one("select count(*)::int from public.gz_xp_events where session_id = $1 and reason in ('stage','game')", [s3]));
ok(repeatXp === 0, `third run on the same level adds no stage/finish XP again (run XP ${run3.last.session.xp}, all from questions never rewarded before)`);
const qTwice = await as(A, () => one("select count(*)::int from (select ref from public.gz_xp_events where reason = 'correct' group by ref having count(*) > 1) x"));
ok(qTwice === 0, "no question ever pays its correct-answer XP twice");

// --- Resume / double submit -------------------------------------------------
await as(B, async () => {
  const s = await one("select public.gz_start('lost-treasure', 1, 'hard', false) as j");
  const r1 = await one("select public.gz_next_round($1) as j", [s.id]);
  const again = await one("select public.gz_start('lost-treasure', 1, 'hard', false) as j");
  ok(again.id === s.id, "starting again returns the adventure in progress");
  const r2 = await one("select public.gz_next_round($1) as j", [s.id]);
  ok(r2.round.round === r1.round.round, "after a refresh the same round comes back (no new questions)");
  const q = r1.round.questions[0];
  await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, JSON.stringify([keys.get(q.id)[0]])]);
  const e = await err(db.query("select public.gz_answer($1, $2, $3::jsonb)", [s.id, q.id, JSON.stringify([keys.get(q.id)[0]])]));
  ok(e && e.includes("not_pending"), "answering the same question twice is refused");
  const fake = await err(db.query("select public.gz_answer($1, 'u1-final-h7', '[\"take\"]'::jsonb)", [s.id]));
  ok(fake && fake.includes("not_pending"), "answering a question that was not served is refused");
  const hard = r1.round.questions.every((x) => x.id.includes("-h"));
  ok(hard, "Hard mode serves hard questions first");
  const r3 = await one("select public.gz_next_round($1) as j", [s.id]);
  const played = r3.round.questions.find((x) => x.id === q.id);
  ok(played.answered && played.solved === keys.get(q.id)[0], "after a refresh mid-board, the played pair shows its target");
  ok(r3.round.questions.filter((x) => !x.answered).every((x) => x.solved === null), "unplayed pairs never reveal their target");
});

// --- Security ---------------------------------------------------------------
await as(B, async () => {
  ok((await one("select count(*)::int from public.gz_sessions where user_id = $1", [A])) === 0, "B cannot see A's sessions");
  ok((await one("select count(*)::int from public.gz_xp_events where user_id = $1", [A])) === 0, "B cannot see A's XP");
  ok((await one("select count(*)::int from public.gz_answers a join public.gz_sessions s on s.id = a.session_id where s.user_id = $1", [A])) === 0, "B cannot see A's answers");
  const sA = s1.id;
  ok((await err(db.query("select public.gz_results($1)", [sA]))) !== null, "B cannot open A's results");
  ok((await err(db.query("select public.gz_next_round($1)", [sA]))) !== null, "B cannot play A's session");
  ok((await err(db.query("select * from public.gz_question_keys"))) !== null || (await one("select count(*)::int from public.gz_question_keys")) === 0, "students cannot read answer keys");
  ok((await err(db.query("select count(*) from public.gz_questions"))) !== null || (await one("select count(*)::int from public.gz_questions")) === 0, "students cannot list the bank directly");
  ok((await err(db.query(`insert into public.gz_xp_events (user_id, reason, ref, amount) values ('${B}', 'game', 'x', 9999)`))) !== null, "students cannot insert XP");
  ok((await err(db.query(`update public.gz_sessions set xp = 9999`))) !== null, "students cannot edit sessions");
  ok((await err(db.query(`select public.gz_award('${B}', null, 'game', 'y', 9999)`))) !== null, "students cannot call the internal award function");
  ok((await err(db.query(`insert into public.gz_badges (user_id, badge) values ('${B}', 'perfect_explorer')`))) !== null, "students cannot give themselves badges");
});
await as(C, async () => {
  ok((await err(db.query("select public.gz_start('lost-treasure', 1, 'easy', false)"))) !== null, "deactivated accounts cannot start a game");
});
await db.exec("reset role; select set_config('request.jwt.claim.sub', '', false); set role anon;");
ok((await err(db.query("select public.gz_overview('lost-treasure')"))) !== null, "anonymous visitors cannot call the API");
await db.exec("reset role;");
const ov = await as(A, () => one("select public.gz_overview('lost-treasure') as j"));
ok(ov.xp_total > 0 && ov.history.length === 3 && ov.units["1"] === 120 && ov.active === null, `overview: ${ov.xp_total} XP, ${ov.history.length} finished runs, unit 1 has ${ov.units["1"]} questions`);
const noUnit = await as(A, () => err(db.query("select public.gz_start('lost-treasure', 2, 'easy', true)")));
ok(noUnit && noUnit.includes("no_questions"), "units without questions cannot be started");

if (WITH_ADMIN) {
  const { adminTests } = await import("./test-admin-sql.mjs");
  failures += await adminTests({ db, as, one, rpc, err, ok: (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); return c; }, A, B, keys });
  const { bulkTests } = await import("./test-bulk-sql.mjs");
  failures += await bulkTests({ db, as, one, err, ok: (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); return c; } });
  const { grammarTests } = await import("./test-grammar-sql.mjs");
  failures += await grammarTests({ db, as, one, err, ok: (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); return c; }, repo });
  const { talkTests } = await import("./test-talk-sql.mjs");
  failures += await talkTests({ db, as, one, err, ok: (c, m) => { console.log(`${c ? "PASS" : "FAIL"} ${m}`); return c; }, repo });
}

console.log(failures ? `\n${failures} FAILED` : "\nALL PASSED");
process.exit(failures ? 1 : 0);
