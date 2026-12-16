// SQL tests for Talk Town: functions (topics), dialogues played line after line,
// the dialogue editor's save, XP without duplicates, access rules, and proof that
// the other games keep working as before.
// Run by test-sql.mjs after the other tests, in the same in-memory database.

import { readFileSync } from "node:fs";
import { talkTownDialogues } from "./talk-town-dialogues.mjs";

export async function talkTests({ db, as, one, err, ok: check, repo }) {
  let failures = 0;
  const ok = (c, m) => { if (!check(c, m)) failures++; };
  const D = "44444444-4444-4444-4444-444444444444"; // admin (created by the admin tests)
  const S = "99999999-9999-9999-9999-999999999991"; // student
  const T = "99999999-9999-9999-9999-999999999992"; // another student
  await db.exec(`insert into auth.users values ('${S}', 'ts@x'), ('${T}', 'tt@x');
    insert into public.profiles (id, email, role) values ('${S}', 'ts@x', 'student'), ('${T}', 'tt@x', 'student');`);
  const asAdmin = (fn) => as(D, fn);
  const j = (v) => JSON.stringify(v);
  const G = "talk-town";

  const xpOther = () => one(`select md5(coalesce(string_agg(user_id || reason || ref || amount, ',' order by id), '')) from public.gz_xp_events
    where ref not like '${G}:%'`);
  const otherGames = () => one(`select md5(coalesce(string_agg(x, ',' order by x), '')) from (
      select game_id || stage || mode || need || title as x from public.gz_stages where game_id <> '${G}'
      union all select game_id || rule || value from public.gz_reward_rules where game_id <> '${G}'
      union all select q.id || q.status || gq.game_id || gq.stage from public.gz_questions q
        join public.gz_game_questions gq on gq.question_id = q.id where gq.game_id <> '${G}') y`);
  const xp0 = await xpOther();
  const games0 = await otherGames();

  // --- The game, as the migration creates it --------------------------------------------
  const g = await one(`select to_jsonb(g) from public.gz_games g where id = '${G}'`);
  ok(g && !g.is_published && g.is_active && g.category === "functions" && g.category_only === true, "Talk Town exists, hidden, Functions only");
  const st = await one(`select jsonb_agg(jsonb_build_object('s', stage, 'm', mode, 'a', is_active, 'n', need) order by stage) from public.gz_stages where game_id = '${G}'`);
  ok(st[0].m === "dialogue" && st[0].a && st.slice(1).every((x) => !x.a), "one conversation stage; the other four are switched off");
  ok((await one(`select value from public.gz_reward_rules where game_id = '${G}' and rule = 'fast_easy'`)) === 20, "more seconds for a fast answer (listening takes time)");
  ok((await one("select count(*)::int from public.gz_topics")) === 13, "13 functions");
  ok((await one(`select count(*)::int from public.gz_badge_defs where game_id = '${G}'`)) === 2, "two Talk Town badges");

  // Students cannot read or write the new tables directly.
  await as(S, async () => {
    ok((await one("select count(*)::int from public.gz_topics")) === 0 && (await one("select count(*)::int from public.gz_dialogues")) === 0,
      "students cannot read topics or dialogues directly");
    ok((await err(db.query("insert into public.gz_topics (id, title) values ('hack', 'x')"))) !== null, "students cannot add a function");
    ok(/not_allowed/.test(await err(db.query("select public.gz_admin_save_dialogue('{}'::jsonb)")) ?? ""), "students cannot save dialogues");
    ok(/not_allowed/.test(await err(db.query("select public.gz_admin_dialogue('tt-news-1')")) ?? ""), "students cannot open the dialogue editor");
  });

  // --- The exam-based starter dialogues ---------------------------------------------------
  const SEED = `${repo}/supabase/migrations/20261230000100_talk_town_dialogues.sql`;
  await db.exec(readFileSync(SEED, "utf8"));
  const forms = talkTownDialogues(1);
  const nLines = forms.reduce((a, f) => a + f.turns.length, 0);
  ok((await one("select count(*)::int from public.gz_dialogues")) === 39 && forms.length === 39, "39 dialogues: three per function");
  const lines = (await db.query(`select q.*, k.answer from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id
    where q.dialogue_id is not null order by q.dialogue_id, q.dialogue_step`)).rows;
  ok(lines.length === nLines, `every line is in the bank (${lines.length})`);
  ok(lines.every((q) => q.area === "functions" && q.status === "draft" && q.is_sample && q.qtype === "multiple_choice"), "all Functions, drafts, samples");
  ok((await one(`select count(*)::int from public.gz_game_questions where game_id = '${G}' and stage = 1`)) === nLines, "every line is in the conversation stage");
  const levels = await one(`select jsonb_object_agg(topic, n) from (select d.topic, count(distinct q.difficulty)::int n
    from public.gz_dialogues d join public.gz_questions q on q.dialogue_id = d.id group by d.topic) x`);
  ok(Object.values(levels).length === 13 && Object.values(levels).every((n) => n === 3), "each function has an easy, a medium and a hard dialogue");
  // Same as the dialogue editor would save: rebuild one through the editor and compare.
  const probe = forms.find((f) => f.id === "tt-complaining-2");
  const before = await asAdmin(() => one("select public.gz_admin_dialogue('tt-complaining-2') as j"));
  await asAdmin(() => db.query("select public.gz_admin_save_dialogue($1::jsonb)", [j(probe)]));
  const after = await asAdmin(() => one("select public.gz_admin_dialogue('tt-complaining-2') as j"));
  // (Options b and c changed later in 20270103000000_talk_town_harder_replies.sql: compare the rest.)
  const core = (turns) => j(turns.map((t) => [t.npc, t.options[0], t.correct, t.explanation]));
  ok(core(before.turns) === core(after.turns) && before.unit === after.unit, "the seed holds exactly what the dialogue editor saves");
  ok(before.turns.length === probe.turns.length && before.turns[0].npc === probe.turns[0].npc && before.turns[0].correct === 0,
    "the editor reads a dialogue back line by line");
  // On the live site the places update ran after the seed: run it again here the same way.
  const PLACES = `${repo}/supabase/migrations/20261231000000_talk_town_places.sql`;
  ok((await err(db.exec(readFileSync(PLACES, "utf8")))) === null, "the places update runs after the seed (and can run twice)");
  const moved = await one("select jsonb_object_agg(id, place) from public.gz_dialogues where id in ('tt-opinion-1', 'tt-requests-2', 'tt-complaining-2')");
  ok(moved["tt-opinion-1"] === "Park" && moved["tt-requests-2"] === "Classroom" && moved["tt-complaining-2"] === "Restaurant",
    `starter conversations get more places (${j(moved)})`);
  // More places (batch 2): six new drafts, each a new place for its function.
  const MORE = `${repo}/supabase/migrations/20270101000000_talk_town_more_places.sql`;
  await db.exec(readFileSync(MORE, "utf8"));
  const more = talkTownDialogues(2);
  const moreLines = (await db.query(`select q.status, q.is_sample, q.dialogue_id from public.gz_questions q where q.dialogue_id = any($1)`, [more.map((f) => f.id)])).rows;
  ok(more.length === 6 && (await one("select count(*)::int from public.gz_dialogues")) === 45, "six more conversations (45 in all)");
  ok(moreLines.length === more.reduce((a, f) => a + f.turns.length, 0) && moreLines.every((q) => q.status === "draft" && q.is_sample),
    `their ${moreLines.length} lines are drafts`);
  ok((await one(`select count(*)::int from public.gz_game_questions g join public.gz_questions q on q.id = g.question_id
      where g.game_id = '${G}' and g.stage = 1 and q.dialogue_id = any(array[${more.map((f) => `'${f.id}'`).join(",")}])`)) === moreLines.length,
    "they are in the conversation stage");
  ok((await err(db.exec(readFileSync(MORE, "utf8")))) === null && (await one("select count(*)::int from public.gz_dialogues")) === 45, "running it twice adds nothing");
  const reqPlaces = await one("select jsonb_agg(distinct place) from public.gz_dialogues where topic = 'requests'");
  ok(["Shop", "Restaurant", "Classroom", "Library"].every((p) => reqPlaces.includes(p)), `making requests: ${reqPlaces.join(", ")}`);
  await db.exec(readFileSync(`${repo}/supabase/migrations/20270102000000_talk_town_teacher.sql`, "utf8"));
  ok((await one("select character from public.gz_dialogues where id = 'tt-clarification-1'")) === "Teacher.Soufiane, your English teacher",
    "the English teacher of the first clarification conversation is Teacher.Soufiane");
  // Harder wrong replies: options b and c take the text of the content file; a line
  // the teacher has edited keeps its text.
  await asAdmin(() => db.query(`update public.gz_questions set payload = jsonb_set(payload, '{options,1,text}', '"Teacher text"') where id = 'tt-news-1-1'`));
  const HARDER = readFileSync(`${repo}/supabase/migrations/20270103000000_talk_town_harder_replies.sql`, "utf8");
  ok((await err(db.exec(HARDER))) === null && (await err(db.exec(HARDER))) === null, "the harder replies update runs (and can run twice)");
  const nowOpts = Object.fromEntries((await db.query(`select id, payload->'options' o from public.gz_questions where dialogue_id is not null`)).rows.map((r) => [r.id, r.o]));
  const wanted = [...talkTownDialogues(1), ...talkTownDialogues(2)].flatMap((f) => f.turns.map((t, i) => [`${f.id}-${i + 1}`, t.options]));
  const mismatch = wanted.filter(([id, o]) => id !== "tt-news-1-1" && (nowOpts[id][1].text !== o[1] || nowOpts[id][2].text !== o[2] || nowOpts[id][0].text !== o[0]));
  ok(wanted.length === 212 && mismatch.length === 0, `every line has the new wrong replies and the same right one (${mismatch.map((m) => m[0]).join(", ") || "all match"})`);
  ok(nowOpts["tt-news-1-1"][1].text === "Teacher text" && nowOpts["tt-news-1-1"][2].text === "Could you repeat that, please?",
    "a line the teacher edited is left as it is");
  const questionsOk = wanted.every(([, o]) => !o[0].trim().endsWith("?") || (o[1].trim().endsWith("?") && o[2].trim().endsWith("?")));
  ok(questionsOk, "when the right reply is a question, the wrong ones are questions too");
  const placesOf = await one(`select jsonb_object_agg(topic, n) from (select topic, count(distinct place)::int n from public.gz_dialogues group by topic) x`);
  ok(Object.values(placesOf).every((n) => n >= 2), `every function can be practised in two or more places (${j(placesOf)})`);
  const rerun = await err(db.exec(readFileSync(SEED, "utf8")));
  ok(rerun === null && (await one("select count(*)::int from public.gz_questions where dialogue_id is not null")) === nLines + moreLines.length, "running the seed again adds nothing");

  // --- A dialogue's lines stay in conversation stages, and nothing else goes there --------
  const vocab = await one("select (select id from public.gz_questions where area = 'functions' and dialogue_id is null limit 1) as id")
    ?? await asAdmin(async () => (await one("select public.gz_admin_save($1::jsonb) as j", [j({ qtype: "multiple_choice", unit: 1, area: "functions",
      prompt: "Which one is an apology?", options: ["I'm sorry.", "Well done!"], correct: 0, status: "draft" })])).id);
  const intoTalk = await asAdmin(() => err(db.query("insert into public.gz_game_questions (game_id, stage, question_id) values ($1, 1, $2)", [G, vocab])));
  ok(/plays conversations/.test(intoTalk ?? ""), "an ordinary question cannot go in the conversation stage");
  const intoOther = await asAdmin(() => err(db.query("insert into public.gz_game_questions (game_id, stage, question_id) values ('lost-treasure', 2, 'tt-news-1-1')")));
  ok(/line of a dialogue/.test(intoOther ?? ""), "a dialogue line cannot go in another game");

  // --- Hidden, then drafts only -------------------------------------------------------------
  const start = (topic, diff, restart = true) => one("select public.gz_start($1, 0, $2, $3, $4) as j", [G, diff, restart, topic]);
  ok(/no_game/.test(await as(S, () => err(start("news", "easy")))), "students cannot start the hidden game");
  await asAdmin(() => db.query(`update public.gz_games set is_published = true where id = '${G}'`));
  ok(/no_questions/.test(await as(S, () => err(start("news", "easy")))), "a function with only drafts cannot be played");
  ok(/bad_input/.test(await as(S, () => err(one("select public.gz_start($1, 0, 'easy', true) as j", [G])))), "Talk Town needs a function");
  ok(/bad_input/.test(await as(S, () => err(start("nope", "easy")))), "an unknown function is refused");

  // A dialogue with a gap (line 2 still a draft) is not offered.
  await asAdmin(() => db.query("select public.gz_admin_set_status($1, 'published')", [["tt-news-1-1", "tt-news-1-3", "tt-news-1-4"]]));
  ok(/no_questions/.test(await as(S, () => err(start("news", "easy")))), "a dialogue is offered only when all its lines are published");
  const newsIds = lines.filter((q) => q.dialogue_id.startsWith("tt-news-")).map((q) => q.id);
  await asAdmin(() => db.query("select public.gz_admin_set_status($1, 'published')", [newsIds]));
  const ov = await as(S, () => one("select public.gz_overview($1) as j", [G]));
  const news = ov.topics.find((t) => t.id === "news");
  ok(ov.topics.length === 13 && news.dialogues === 3 && ov.topics.filter((t) => t.dialogues > 0).length === 1,
    "the overview lists the 13 functions; only Good & bad news has (3) dialogues ready");

  // --- Play a conversation ------------------------------------------------------------------
  const KEYS = new Map((await db.query("select question_id, answer from public.gz_question_keys")).rows.map((r) => [r.question_id, r.answer]));
  async function talk(user, topic, diff, { wrong = [] } = {}) {
    return as(user, async () => {
      const s = await start(topic, diff);
      const served = [], steps = [], hist = [];
      let last = null, leak = false;
      for (let guard = 0; guard < 30; guard++) {
        const r = await one("select public.gz_next_round($1) as j", [s.id]);
        if (!r.round) break;
        const q = r.round.questions.find((x) => !x.answered);
        if (!q) break;
        served.push(q.id);
        steps.push(q.dialogue.step);
        hist.push(q.dialogue.history.length);
        if (j(r).includes('"key"') || j(r).includes("explanation")) leak = true;
        const key = KEYS.get(q.id)[0];
        const pickId = wrong.includes(q.dialogue.step) ? q.payload.options.find((o) => o.id !== key).id : key;
        last = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, j([pickId])]);
        if (last.game_complete) break;
      }
      return { s, served, steps, hist, last, leak };
    });
  }
  const p1 = await talk(S, "news", "easy");
  const dlg = p1.served[0].replace(/-\d+$/, "");
  ok(dlg === "tt-news-1", `the easy level starts with the easy dialogue (${dlg})`);
  ok(j(p1.steps) === j([1, 2, 3, 4]) && p1.served.every((id) => id.startsWith(dlg + "-")), "the lines come in order, from one dialogue only");
  ok(j(p1.hist) === j([0, 1, 2, 3]), "each line shows the conversation so far");
  ok(!p1.leak, "no answer key or explanation is sent before answering");
  ok(p1.last.game_complete && p1.last.session.status === "finished", "the visit ends when the conversation ends");
  ok(p1.last.xp.stage === 20 && p1.last.xp.game === 50, "stage and game XP at the end of the conversation");
  ok(p1.last.new_badges.includes("smooth_talker") && p1.last.new_badges.includes("perfect_speaker"), "badges: finished, and with no mistake");
  const refs = await one(`select jsonb_agg(reason || '|' || ref order by id) from public.gz_xp_events where user_id = '${S}' and reason in ('stage', 'game')`);
  ok(j(refs) === j(["stage|talk-town:news:easy:1", "game|talk-town:news:easy"]), `XP references name the function (${j(refs)})`);

  // Replay: a new dialogue first, wrong replies are not asked again, no XP twice.
  const p2 = await talk(S, "news", "easy", { wrong: [2] });
  ok(!p2.served[0].startsWith("tt-news-1-"), `replaying offers a dialogue not played yet (${p2.served[0]})`);
  ok(new Set(p2.served).size === p2.served.length && p2.last.game_complete, "a missed line is not asked again: the conversation goes on to the end");
  const p3 = await talk(S, "news", "easy");
  ok(p3.last.xp.game === 0 && p3.last.xp.stage === 0, "no stage or game XP twice for the same function and level");
  const p4 = await talk(T, "news", "hard", { wrong: [1, 2, 3, 4, 5] });
  ok(p4.served[0].startsWith("tt-news-3-") && p4.last.game_complete && p4.last.session.correct === 0, "hard starts with the hard dialogue; all wrong still ends the visit");
  ok(p4.last.xp.total === p4.last.xp.stage + p4.last.xp.game, "wrong replies give no answer XP");
  const res = await as(T, () => one("select public.gz_results($1) as j", [p4.s.id]));
  ok(res.mistakes.length === 5 && res.mistakes[0].correct_answer.length > 0, "results list every missed line with the right reply");

  // The session remembers the function; resume returns the same visit.
  const mid = await as(S, async () => {
    const s = await start("news", "medium");
    const r = await one("select public.gz_next_round($1) as j", [s.id]);
    const again = await one("select public.gz_start($1, 0, 'medium', false, 'news') as j", [G]);
    return { s, r, again };
  });
  ok(mid.s.topic === "news" && mid.again.id === mid.s.id && mid.r.round.questions[0].dialogue.steps === 5, "a visit keeps its function and can be resumed");

  // --- Choose a place: one conversation of the function, at its own level ---------------
  const ovP = await as(S, () => one("select public.gz_overview($1) as j", [G]));
  const newsPlaces = ovP.topics.find((t) => t.id === "news").places;
  ok(newsPlaces.length === 3 && new Set(newsPlaces.map((p) => p.place)).size === 3 && newsPlaces[0].difficulty === "easy",
    `a function lists its places, easiest first (${newsPlaces.map((p) => p.place).join(", ")})`);
  ok(newsPlaces.find((p) => p.id === "tt-news-1").done && !ovP.topics.find((t) => t.id === "opinion").places.length,
    "a place played before is marked; a function with only drafts has no place");
  const choose = (topic, dlg, diff = "easy") => one("select public.gz_start($1, 0, $2, true, $3, $4) as j", [G, diff, topic, dlg]);
  const chosen = await as(T, async () => {
    const s = await choose("news", "tt-news-3");
    const r = await one("select public.gz_next_round($1) as j", [s.id]);
    return { s, first: r.round.questions[0].id };
  });
  ok(chosen.s.dialogue_id === "tt-news-3" && chosen.s.difficulty === "hard" && chosen.first === "tt-news-3-1" && chosen.s.place === "Teacher's office",
    "choosing a place plays that conversation, at its own level");
  ok(/bad_input/.test(await as(T, () => err(choose("news", "tt-opinion-1"))) ?? ""), "a place of another function is refused");
  ok(/no_questions/.test(await as(T, () => err(choose("opinion", "tt-opinion-1"))) ?? ""), "a place whose lines are drafts cannot be chosen");
  const other = await as(T, async () => {
    const s = await choose("news", "tt-news-2");
    const seen = [];
    for (let g = 0; g < 10; g++) {
      const r = await one("select public.gz_next_round($1) as j", [s.id]);
      if (!r.round) break;
      const q = r.round.questions.find((x) => !x.answered);
      seen.push(q.id);
      const res = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, j(KEYS.get(q.id))]);
      if (res.game_complete) break;
    }
    return seen;
  });
  ok(other.length === 5 && other.every((id) => id.startsWith("tt-news-2-")), "the visit plays only the chosen conversation, to its end");

  // --- Editor: create, change, delete ------------------------------------------------------
  const form = { topic: "offering", title: "Test", place: "Kitchen", character: "Mum", voice: "female", unit: 7, difficulty: "easy", status: "draft",
    turns: [{ npc: "Tea?", options: ["Yes, please.", "How sad!"], correct: 0 }, { npc: "Sugar?", options: ["No, thanks.", "Well done!"], correct: 0 },
      { npc: "Cake?", options: ["I'd love some.", "Sorry I'm late."], correct: 0 }] };
  const made = await asAdmin(() => one("select public.gz_admin_save_dialogue($1::jsonb) as j", [j(form)]));
  ok(made.created && made.lines === 3, "an admin creates a dialogue");
  const shorter = { ...form, id: made.id, turns: form.turns.slice(0, 2) };
  await asAdmin(() => db.query("select public.gz_admin_save_dialogue($1::jsonb)", [j(shorter)]));
  ok((await one("select count(*)::int from public.gz_questions where dialogue_id = $1", [made.id])) === 2, "removing a line removes it from the bank");
  const bad = await asAdmin(() => err(db.query("select public.gz_admin_save_dialogue($1::jsonb)", [j({ ...form, turns: [{ npc: "", options: ["a"], correct: 0 }] })])));
  ok(/Line 1/.test(bad ?? ""), `a bad line is refused with its line number (${bad})`);
  const played = await asAdmin(() => err(db.query("select public.gz_admin_delete_dialogue('tt-news-1')")));
  ok(/already played/.test(played ?? ""), "a played dialogue cannot be deleted");
  const del = await asAdmin(() => one("select public.gz_admin_delete_dialogue($1) as j", [made.id]));
  ok(del.deleted_lines === 2 && (await one("select count(*)::int from public.gz_dialogues where id = $1", [made.id])) === 0, "an unplayed dialogue is deleted");

  // --- Nothing else changed -----------------------------------------------------------------
  ok((await xpOther()) === xp0, "XP of the other games is untouched");
  ok((await otherGames()) === games0, "the other games' stages, rules and questions are untouched");
  const gb = await as(T, () => err(one("select public.gz_start('lost-treasure', 1, 'easy', true) as j")));
  ok(gb === null, "The Lost Treasure still starts as before (no function needed)");
  return failures;
}
