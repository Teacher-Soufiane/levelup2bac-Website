// SQL tests for Grammar Battle: the game, its exam-based starter questions, the
// one-skill rule, the all-units mode, scoring, XP without duplicates and access.
// Run by test-sql.mjs after the other tests, in the same in-memory database.

import { readFileSync } from "node:fs";
import { grammarBattleForms } from "./grammar-battle-questions.mjs";

export async function grammarTests({ db, as, one, err, ok: check, repo }) {
  let failures = 0;
  const ok = (c, m) => { if (!check(c, m)) failures++; };
  const D = "44444444-4444-4444-4444-444444444444"; // admin (created by the admin tests)
  const S = "77777777-7777-7777-7777-777777777777"; // student
  const T = "88888888-8888-8888-8888-888888888888"; // another student
  await db.exec(`insert into auth.users values ('${S}', 'gs@x'), ('${T}', 'gt@x');
    insert into public.profiles (id, email, role) values ('${S}', 'gs@x', 'student'), ('${T}', 'gt@x', 'student');`);
  const asAdmin = (fn) => as(D, fn);
  const j = (v) => JSON.stringify(v);
  const G = "grammar-battle";

  // Snapshot of The Lost Treasure and of past results, to prove nothing changes.
  const ltSnap = () => one(`select md5(coalesce(string_agg(x, ',' order by x), '')) from (
      select q.id || q.status || q.payload::text || q.explanation || k.answer::text as x
      from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id
      join public.gz_game_questions gq on gq.question_id = q.id and gq.game_id = 'lost-treasure'
      union all select 'stage' || stage || title || mode || need from public.gz_stages where game_id = 'lost-treasure'
      union all select 'rule' || rule || value from public.gz_reward_rules where game_id = 'lost-treasure'
      union all select 'game' || title || is_published || is_active || array_to_string(units, '.') || category_only from public.gz_games where id = 'lost-treasure') y`);
  const lt0 = await ltSnap();
  const other0 = await histOther(db);

  // --- The game, as the migration creates it --------------------------------------------
  const g = await one(`select to_jsonb(g) from public.gz_games g where id = '${G}'`);
  ok(g && !g.is_published && g.is_active && g.category === "grammar" && g.category_only === true && g.units.length === 10,
    "Grammar Battle exists, hidden until published, Grammar only, units 1-10");
  const st = await one(`select jsonb_agg(jsonb_build_object('s', stage, 'm', mode, 't', title) order by stage) from public.gz_stages where game_id = '${G}'`);
  ok(st.length === 5 && st.every((x) => x.m === "single") && st[0].t === "The Apprentice" && st[4].t === "The Grammar King",
    "five one-question-at-a-time rounds, named opponents");
  ok((await one(`select count(*)::int from public.gz_reward_rules where game_id = '${G}'`)) === 9, "its XP values use the usual rules");
  ok((await one(`select count(*)::int from public.gz_badge_defs where game_id = '${G}'`)) === 2, "two Grammar Battle badges");
  ok((await one("select count(*)::int from public.gz_games where category_only and id <> 'talk-town'")) === 1, "every other game keeps taking any skill");

  // --- The exam-based starter questions --------------------------------------------------
  const SEEDS = ["20261228000100_grammar_battle_questions.sql", "20261229000000_grammar_battle_questions_2.sql"];
  await db.exec(readFileSync(`${repo}/supabase/migrations/${SEEDS[0]}`, "utf8"));
  const pos1 = await one(`select jsonb_object_agg(question_id, position) from public.gz_game_questions where game_id = '${G}'`);
  await db.exec(readFileSync(`${repo}/supabase/migrations/${SEEDS[1]}`, "utf8"));
  const pos2 = await one(`select jsonb_object_agg(question_id, position) from public.gz_game_questions where game_id = '${G}'`);
  ok(Object.entries(pos1).every(([id, n]) => pos2[id] === n), "the second batch keeps the first batch's questions where they were");
  const dupPos = await one(`select count(*)::int from (select stage, position from public.gz_game_questions where game_id = '${G}'
    group by stage, position having count(*) > 1) d`);
  ok(dupPos === 0, "the second batch goes after the questions already in each round");
  const forms = grammarBattleForms();
  const seeded = (await db.query(`select q.id, q.unit, q.area, q.status, q.is_sample, q.qtype, q.kind, q.skill, q.difficulty, q.prompt,
      q.payload, q.explanation, k.answer, gq.stage
    from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id
    left join public.gz_game_questions gq on gq.question_id = q.id and gq.game_id = '${G}'
    where q.id like 'gb-u%' order by q.id`)).rows;
  ok(seeded.length === 240 && forms.length === 240, `240 Grammar questions are added (${seeded.length})`);
  ok(seeded.every((q) => q.area === "grammar" && q.status === "draft" && q.is_sample), "all Grammar, all drafts, all marked as samples");
  const perUnit = seeded.reduce((m, q) => ((m[q.unit] = (m[q.unit] ?? 0) + 1), m), {});
  ok(Object.keys(perUnit).length === 10 && Object.values(perUnit).every((n) => n === 24), "24 per unit, for all 10 units");
  ok(seeded.every((q) => q.stage >= 1 && q.stage <= 5), "each is placed in one Grammar Battle round");
  ok(seeded.every((q) => /Based on the 20(0[89]|1[0-5]|22|26) national exam/.test(q.explanation)), "each explanation names its national exam");
  for (let u = 1; u <= 10; u++) {
    const st = new Set(seeded.filter((q) => q.unit === u).map((q) => q.stage));
    if (st.size !== 5) ok(false, `unit ${u} has a question in every round (${[...st]})`);
  }
  const short = await one(`select count(*)::int from public.gz_stages s cross join generate_series(1, 10) u
    where s.game_id = '${G}' and s.need > (select count(*) from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id
      where gq.game_id = s.game_id and gq.stage = s.stage and q.unit = u)`);
  ok(short === 0, "every unit has enough questions in each round to reach its hits to win");
  // Exactly what the editor would save from the same form.
  let same = 0;
  for (const f of forms) {
    const { stage, ...form } = f;
    const b = await asAdmin(() => one("select public.gz_admin_build($1::jsonb) as j", [j(form)]));
    const q = seeded.find((x) => x.id === f.id);
    const r = b.row;
    if (q && !b.errors.length && j(b.key) === j(q.answer) && j(r.payload) === j(q.payload) && r.prompt === q.prompt && r.kind === q.kind
        && r.skill === q.skill && r.qtype === q.qtype && r.explanation === q.explanation && r.difficulty === q.difficulty && stage === q.stage) same++;
    else ok(false, `${f.id} matches the editor's own build`);
  }
  ok(same === 240, "every Grammar Battle question is exactly what the question editor would save");
  const rerun = [];
  for (const f of SEEDS) rerun.push(await err(db.exec(readFileSync(`${repo}/supabase/migrations/${f}`, "utf8"))));
  ok(rerun.every((e) => e === null) && (await one("select count(*)::int from public.gz_questions where id like 'gb-u%'")) === 240
    && (await one(`select count(*)::int from public.gz_game_questions where game_id = '${G}'`)) === 240, "running the seeds again adds nothing");

  // --- Drafts and hidden games are not playable ------------------------------------------
  const start = (unit, diff, restart = true) => one("select public.gz_start($1, $2, $3, $4) as j", [G, unit, diff, restart]);
  ok(/no_game/.test(await as(S, () => err(start(3, "easy")))), "students cannot start the hidden game");
  await asAdmin(() => db.query(`update public.gz_games set is_published = true where id = '${G}'`));
  ok(/no_questions/.test(await as(S, () => err(start(3, "easy")))), "drafts are not playable: a unit with only drafts has no questions");
  ok(/no_questions/.test(await as(S, () => err(start(0, "easy")))), "all-units mode with only drafts has no questions either");
  const ov0 = await as(S, () => one("select public.gz_overview($1) as j", [G]));
  ok(Object.keys(ov0.units).length === 0, "the game shows no playable unit while everything is a draft");

  // --- One skill only: Grammar ------------------------------------------------------------
  const vocab = await one("select id from public.gz_questions where area = 'vocabulary' and kind = 'choice' limit 1");
  const placeVocab = await asAdmin(() => err(db.query("insert into public.gz_game_questions (game_id, stage, question_id) values ($1, 2, $2)", [G, vocab])));
  ok(/only takes Grammar questions/.test(placeVocab ?? ""), "a vocabulary question cannot be placed in Grammar Battle");
  const vocabUnit = await one("select unit from public.gz_questions where id = $1", [vocab]);
  const stageVocab = await asAdmin(() => err(db.query("select public.gz_admin_set_stage_questions($1, 2, $2, $3)", [G, vocabUnit, [vocab]])));
  ok(/only takes Grammar questions/.test(stageVocab ?? ""), "…not even from the stage screen");
  const vocabForm = { qtype: "multiple_choice", unit: 4, difficulty: "easy", area: "vocabulary", prompt: "Which word means 'to use again'?",
    options: ["recycle", "pollute", "waste"], correct: 0, explanation: "To recycle is to use again.", status: "published", placements: [{ game: G, stage: 1 }] };
  ok(/only takes Grammar questions/.test((await asAdmin(() => err(one("select public.gz_admin_save($1::jsonb) as j", [j(vocabForm)])))) ?? ""),
    "…nor from the question editor");

  // Admin writes a new Grammar question and puts it in Grammar Battle (the editor's own save).
  const newQ = { qtype: "fill_blank", unit: 4, difficulty: "easy", area: "grammar", prompt: "Plastic bottles ___ (recycle) in this factory every day.",
    answers: ["are recycled"], explanation: "Present passive: are + past participle.", status: "draft", placements: [{ game: G, stage: 1 }] };
  const saved = await asAdmin(() => one("select public.gz_admin_save($1::jsonb) as j", [j(newQ)]));
  ok(saved?.id && (await one("select count(*)::int from public.gz_game_questions where game_id = $1 and question_id = $2", [G, saved.id])) === 1,
    "an admin creates a Grammar question and associates it with Grammar Battle");

  // --- Publish Unit 3 and play it ----------------------------------------------------------
  const unitIds = (u) => seeded.filter((q) => q.unit === u).map((q) => q.id);
  const pub = await asAdmin(() => one("select public.gz_admin_set_status($1, 'published') as j", [unitIds(3)]));
  ok(pub.changed === 24, "the admin publishes the Unit 3 questions");
  ok(/no_questions/.test(await as(S, () => err(start(5, "easy")))), "Unit 5 (still drafts) stays unplayable");
  const ov1 = await as(S, () => one("select public.gz_overview($1) as j", [G]));
  ok(j(ov1.units) === j({ 3: 24 }), `only Unit 3 is offered (${j(ov1.units)})`);

  // Answer keys, read by the test itself (not as the student) before each battle.
  let KEYS = new Map();
  const loadKeys = async () => { KEYS = new Map((await db.query("select question_id, answer from public.gz_question_keys")).rows.map((r) => [r.question_id, r.answer])); };
  async function play(user, unit, diff, { wrongEvery = 0, restart = true } = {}) {
    await loadKeys();
    return as(user, async () => {
      const s = await start(unit, diff, restart);
      const served = [], leaks = [], feedback = [];
      let last = null, n = 0;
      for (let guard = 0; guard < 100; guard++) {
        const r = await one("select public.gz_next_round($1) as j", [s.id]);
        if (!r.round) break;
        for (const q of r.round.questions) {
          if (q.answered) continue;
          n++;
          served.push(q.id);
          const key = KEYS.get(q.id);
          const roundText = j(r.round);
          // "correct" on a question only says whether it was already answered right (false here).
          if (/"(key|answer|answers|explanation|solution)"\s*:/.test(roundText) || q.correct !== false || q.solved
              || (q.kind === "text" && key.some((k) => roundText.toLowerCase().includes(k.toLowerCase()))))
            leaks.push(q.id);
          const wrong = wrongEvery && n % wrongEvery === 0;
          last = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, j(wrong ? ["zzz-wrong"] : [key[0]])]);
          feedback.push({ id: q.id, wrong, correct: last.correct, explanation: last.explanation, answer: last.answer, xp: last.xp.total });
        }
      }
      return { s, last, served, leaks, feedback };
    });
  }

  const run1 = await play(S, 3, "medium", { wrongEvery: 3 });
  const meta = await one("select jsonb_object_agg(id, jsonb_build_object('unit', unit, 'area', area, 'status', status)) from public.gz_questions where id = any ($1)", [run1.served]);
  ok(run1.served.length > 0 && run1.served.every((id) => meta[id].unit === 3 && meta[id].area === "grammar" && meta[id].status === "published"),
    `Unit 3 serves only its published Grammar questions (${new Set(run1.served).size} distinct)`);
  ok(run1.leaks.length === 0, "no answer, key or explanation is sent before the student answers");
  ok(run1.feedback.every((f) => f.correct === !f.wrong), "every answer is marked correctly (right ones right, wrong ones wrong)");
  ok(run1.feedback.every((f) => f.explanation && f.answer), "after each answer the student sees the correct answer and the explanation");
  ok(run1.last.game_complete && run1.last.session.status === "finished" && run1.last.session.unit === 3, "the student completes the battle");
  const ledger1 = await as(S, () => one("select coalesce(sum(amount), 0)::int from public.gz_xp_events where session_id = $1", [run1.s.id]));
  ok(ledger1 === run1.last.session.xp && ledger1 > 0, `the run's XP (${run1.last.session.xp}) equals the XP ledger (${ledger1})`);
  ok(run1.last.session.correct === run1.feedback.filter((f) => !f.wrong).length && run1.last.session.wrong === run1.feedback.filter((f) => f.wrong).length,
    "the score counts match the answers");
  const badges1 = await as(S, () => one("select coalesce(jsonb_agg(badge order by badge), '[]') from public.gz_badges where user_id = $1", [S]));
  ok(badges1.includes("grammar_champion") && !badges1.includes("grammar_flawless"), `winning earns Grammar Champion; mistakes mean no Flawless Fighter (${badges1})`);

  // --- Replay: no duplicate XP -------------------------------------------------------------
  const xpBefore = await as(S, () => one("select coalesce(sum(amount), 0)::int from public.gz_xp_events where user_id = $1", [S]));
  const run2 = await play(S, 3, "medium");
  const xpAfter = await as(S, () => one("select coalesce(sum(amount), 0)::int from public.gz_xp_events where user_id = $1", [S]));
  const correct2 = await as(S, () => one("select count(*)::int from public.gz_xp_events where session_id = $1 and reason in ('correct', 'stage', 'game')", [run2.s.id]));
  const firstRight = new Set(run1.feedback.filter((f) => !f.wrong).map((f) => f.id));
  const newRight = new Set(run2.feedback.filter((f) => !firstRight.has(f.id)).map((f) => f.id));
  ok(run2.last.game_complete && correct2 === newRight.size, `a replay pays correct-answer XP only for questions not yet answered right (${correct2} new)`);
  ok(xpAfter - xpBefore === run2.last.session.xp, "the replay adds exactly what its results screen says");
  ok((await as(S, () => one("select count(*)::int from public.gz_xp_events where user_id = $1 and reason = 'game' and ref = 'grammar-battle:3:medium'", [S]))) === 1,
    "finishing the same unit and difficulty again pays no second finish bonus");
  await loadKeys();
  const dup = await as(S, async () => {
    const s = await start(3, "hard");
    const r = await one("select public.gz_next_round($1) as j", [s.id]);
    const q = r.round.questions[0];
    const key = KEYS.get(q.id);
    await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, j([key[0]])]);
    return err(db.query("select public.gz_answer($1, $2, $3::jsonb)", [s.id, q.id, j([key[0]])]));
  });
  ok(/not_pending/.test(dup ?? ""), "submitting the same answer twice is refused (no double XP)");
  const resumed = await as(S, () => one("select public.gz_start($1, 3, 'hard', false) as j", [G]));
  ok(resumed.unit === 3 && resumed.difficulty === "hard", "refreshing the page resumes the same battle instead of starting a new one");

  // --- All units -------------------------------------------------------------------------------
  await asAdmin(() => one("select public.gz_admin_set_status($1, 'published') as j", [unitIds(9)]));
  await asAdmin(() => db.query("update public.gz_units set is_active = false where unit = 9"));
  const runOff = await play(T, 0, "easy");
  const unitsOff = await one("select array_agg(distinct unit order by unit) from public.gz_questions where id = any ($1)", [runOff.served]);
  ok(j(unitsOff) === "[3]", `all-units mode skips a switched-off unit (units served: ${j(unitsOff)})`);
  await asAdmin(() => db.query("update public.gz_units set is_active = true where unit = 9"));
  const run3 = await play(T, 0, "hard", { wrongEvery: 4 });
  const units3 = await one("select array_agg(distinct unit order by unit) from public.gz_questions where id = any ($1)", [run3.served]);
  const meta3 = await one("select bool_and(area = 'grammar' and status = 'published') from public.gz_questions where id = any ($1)", [run3.served]);
  ok(j(units3) === "[3,9]" && meta3, `all-units mode mixes the published units only (${j(units3)})`);
  ok(run3.last.game_complete && run3.last.session.unit === 0, "an all-units battle can be completed (unit 0 = all units)");
  ok((await as(T, () => one("select count(*)::int from public.gz_xp_events where user_id = $1 and reason = 'game' and ref = 'grammar-battle:0:hard'", [T]))) === 1,
    "all-units has its own finish bonus, paid once");
  await asAdmin(() => db.query(`update public.gz_games set units = '{1,2,3,4,5,6,7,8,10}' where id = '${G}'`));
  const run4 = await play(T, 0, "medium");
  const units4 = await one("select array_agg(distinct unit order by unit) from public.gz_questions where id = any ($1)", [run4.served]);
  ok(j(units4) === "[3]", `all-units mode only uses the units the game offers (${j(units4)})`);
  await asAdmin(() => db.query(`update public.gz_games set units = '{1,2,3,4,5,6,7,8,9,10}' where id = '${G}'`));
  ok(/bad_input/.test(await as(T, () => err(start(11, "easy")))) && /bad_input/.test(await as(T, () => err(start(-1, "easy")))), "units outside 0-10 are refused");

  // A question that later changes skill is no longer picked.
  const q9 = unitIds(9)[0];
  await asAdmin(() => db.query("update public.gz_questions set area = 'vocabulary' where id = $1", [q9]));
  const run5 = await play(T, 9, "easy");
  ok(!run5.served.includes(q9), "a question moved to another skill is no longer picked by Grammar Battle");
  await asAdmin(() => db.query("update public.gz_questions set area = 'grammar' where id = $1", [q9]));

  // --- Students cannot reach admin operations or answer keys ----------------------------------
  const denied = await as(S, async () => [
    await err(db.query("select public.gz_admin_build($1::jsonb)", [j(newQ)])),
    await err(db.query("select public.gz_admin_save($1::jsonb)", [j(newQ)])),
    await err(db.query("select public.gz_admin_set_status($1, 'published')", [unitIds(5)])),
    await err(db.query("select public.gz_admin_form($1)", [unitIds(5)[0]])),
    await err(db.query("select public.gz_fits('grammar-battle', 0, 1, 'grammar')")),
  ]);
  ok(denied.every((e) => e !== null), "students cannot call the admin functions (or the internal picker)");
  const keysSeen = await as(S, () => db.query("select * from public.gz_question_keys").then((r) => r.rows.length, () => 0));
  const draftsSeen = await as(S, () => db.query("select id from public.gz_questions where id like 'gb-u05%'").then((r) => r.rows.length, () => 0));
  ok(keysSeen === 0 && draftsSeen === 0, "students cannot read answer keys or draft questions");
  await as(S, () => db.query(`update public.gz_games set category_only = false where id = '${G}'`).catch(() => null));
  ok((await one(`select category_only from public.gz_games where id = '${G}'`)) === true, "students cannot change the game");

  // --- Nothing else changed -----------------------------------------------------------------
  ok((await ltSnap()) === lt0, "The Lost Treasure (questions, keys, stages, rewards, settings) is unchanged");
  ok((await histOther(db)) === other0, "no earlier result, answer or XP of any other game was changed");
  ok((await one(`select count(*)::int from public.gz_xp_events where reason not in ('correct', 'speed', 'combo', 'stage', 'game')`)) === 0,
    "Grammar Battle uses the existing XP reasons only");

  return failures;
}

// Every session, answer and XP entry of the other games.
async function histOther(db) {
  return (await db.query(`select md5(coalesce(string_agg(x, ',' order by x), '')) as m from (
      select id::text || amount || ref as x from public.gz_xp_events where session_id is null or session_id not in (select id from public.gz_sessions where game_id = 'grammar-battle')
      union all select a.id::text || coalesce(a.is_correct::text, '') || a.points from public.gz_answers a join public.gz_sessions s on s.id = a.session_id where s.game_id <> 'grammar-battle'
      union all select id::text || status || score || xp from public.gz_sessions where game_id <> 'grammar-battle') y`)).rows[0].m;
}
