// SQL tests for the Game Admin (run by test-sql.mjs after the game tests, in the
// same in-memory database): permissions, validation of every question type,
// stages, rewards, badges, CSV import, delete protection, audit log, and a full
// adventure played with the new question types.

export async function adminTests({ db, as, one, err, ok: check, A, B }) {
  let failures = 0;
  const ok = (c, m) => { if (!check(c, m)) failures++; };
  const D = "44444444-4444-4444-4444-444444444444"; // admin
  const E = "55555555-5555-5555-5555-555555555555"; // student who plays the new types
  await db.exec(`insert into auth.users values ('${D}', 'd@x'), ('${E}', 'e@x');
    insert into public.profiles (id, email, role) values ('${D}', 'd@x', 'admin'), ('${E}', 'e@x', 'student');`);
  // Changes written by later migrations themselves (no admin) come before these tests.
  const logStart = (await db.query("select coalesce(max(id), 0)::int as n from public.gz_admin_log")).rows[0].n;
  const save = (q) => one("select public.gz_admin_save_question($1::jsonb) as j", [JSON.stringify(q)]);
  const asAdmin = (fn) => as(D, fn);
  const errorOf = async (q) => (await asAdmin(() => err(save(q)))) ?? "";

  // --- Students are kept out --------------------------------------------------
  await as(B, async () => {
    const q = { qtype: "multiple_choice", unit: 2, prompt: "x?", options: ["a", "b"], correct: 0 };
    ok((await err(save(q)))?.includes("not_allowed"), "a student cannot save a question");
    ok((await err(db.query("select public.gz_admin_build($1::jsonb)", [JSON.stringify(q)])))?.includes("not_allowed"), "a student cannot use the question checker");
    ok((await err(db.query("select public.gz_admin_delete_question('u1-def-e1')")))?.includes("not_allowed"), "a student cannot delete questions");
    ok((await err(db.query("insert into public.gz_questions (id, unit, skill, kind, qtype, difficulty, prompt) values ('hack', 1, 'context', 'choice', 'multiple_choice', 'easy', 'x')"))) !== null,
      "a student cannot insert into the bank directly");
    await db.query("update public.gz_stages set need = 1");
    await db.query("update public.gz_reward_rules set value = 999");
    ok((await one("select count(*)::int from public.gz_admin_log")) === 0, "a student cannot read the audit log");
    ok((await one("select count(*)::int from public.gz_game_questions")) === 0, "a student cannot see which questions are in which stage");
    ok((await err(db.query("insert into public.gz_admin_log (action, entity, entity_id) values ('create','x','y')"))) !== null, "a student cannot write the audit log");
  });
  ok((await one("select max(need)::int from public.gz_stages where game_id <> 'talk-town'")) === 8 && (await one("select max(value)::int from public.gz_reward_rules where rule = 'correct'")) === 10,
    "a student's updates to stages and rewards change nothing");

  // --- Every Unit 1 question opens in the editor and saves back unchanged ---------
  const roundTrip = await asAdmin(() => db.query(`
    select q.id, b -> 'errors' as errors,
           (b -> 'row' -> 'payload') = q.payload and (b -> 'key') = k.answer and (b -> 'row' ->> 'skill') = q.skill
             and (b -> 'row' ->> 'kind') = q.kind and (b -> 'row' ->> 'prompt') = q.prompt as same
    from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id,
         lateral public.gz_admin_build(public.gz_admin_form(q.id)) b
    where q.unit = 1`));
  const broken = roundTrip.rows.filter((r) => r.errors.length || !r.same);
  ok(roundTrip.rows.length === 120 && broken.length === 0,
    `all 120 Unit 1 questions open in the editor and save back unchanged${broken.length ? `: ${broken.slice(0, 3).map((r) => `${r.id} ${JSON.stringify(r.errors)}${r.same ? "" : " (changed)"}`).join("; ")}` : ""}`);
  ok((await as(B, () => err(db.query("select public.gz_admin_form('u1-def-e1')"))))?.includes("not_allowed"), "a student cannot open a question with its answer");

  // --- Validation: every type, good and bad -------------------------------------
  const good = {
    multiple_choice: { qtype: "multiple_choice", unit: 2, difficulty: "easy", prompt: "Which word means funny?", options: ["humorous", "serious", "sad"], correct: 0, explanation: "Humorous = funny.", status: "published" },
    true_false: { qtype: "true_false", unit: 2, difficulty: "easy", prompt: "A pun is a joke that plays on words.", truth: true, explanation: "Yes, a pun plays on words.", status: "published" },
    matching: { qtype: "matching", unit: 2, difficulty: "easy", prompt: "pun", pair: "a joke that plays on words", explanation: "Pun.", status: "published" },
    synonym_antonym: { qtype: "synonym_antonym", unit: 2, difficulty: "easy", prompt: "funny", pair: "amusing", relation: "synonym", explanation: "Funny = amusing.", status: "published" },
    fill_blank: { qtype: "fill_blank", unit: 2, difficulty: "easy", prompt: "Laughter is the best ___ .", answers: ["medicine"], explanation: "A common saying.", status: "published" },
    guess_word: { qtype: "guess_word", unit: 2, difficulty: "easy", clue: "A person who tells jokes on stage", answers: ["comedian"], explanation: "Comedian.", status: "published" },
    sentence_order: { qtype: "sentence_order", unit: 2, difficulty: "easy", tokens: ["Humour", "helps", "people", "relax"], explanation: "Subject + verb + object + verb.", status: "published" },
    word_formation: { qtype: "word_formation", unit: 2, difficulty: "easy", prompt: "He has a great sense of ___ .", root: "humorous", answers: ["humour", "humor"], explanation: "Noun after 'sense of'.", status: "published" },
    odd_one_out: { qtype: "odd_one_out", unit: 2, difficulty: "easy", prompt: "Which word does not belong?", options: ["table", "joke", "pun", "gag"], correct: 0, explanation: "The others are kinds of jokes.", status: "published" },
    context_vocab: { qtype: "context_vocab", unit: 2, difficulty: "easy", prompt: "His ___ made everyone laugh.", options: ["jokes", "tears", "debts"], correct: 0, explanation: "Jokes make people laugh.", status: "published" },
  };
  const ids = {};
  await asAdmin(async () => {
    for (const [t, q] of Object.entries(good)) {
      const r = await err(save(q).then((x) => { ids[t] = x.id; }));
      ok(r === null, `a valid ${t} question is saved${r ? `: ${r}` : ""}`);
    }
  });
  const bad = [
    [{ ...good.multiple_choice, correct: null }, "Mark which option", "multiple choice without a correct answer"],
    [{ ...good.multiple_choice, options: ["Funny", "funny ", "sad"] }, "Two options are the same", "two identical options (ambiguous)"],
    [{ ...good.fill_blank, prompt: "Laughter is the best medicine." }, "blank", "fill in the blank without a blank"],
    [{ ...good.fill_blank, answers: [] }, "correct answer", "fill in the blank without an answer"],
    [{ ...good.true_false, truth: undefined }, "true or false", "true/false without saying which"],
    [{ ...good.guess_word, mask: "c_m_d" }, "as many characters", "guess the word with a wrong-length pattern"],
    [{ ...good.guess_word, mask: "x_______" }, "does not match", "guess the word with a pattern that does not fit"],
    [{ ...good.sentence_order, tokens: ["Hello", "there"] }, "at least 3 parts", "sentence ordering with 2 parts"],
    [{ ...good.sentence_order, answers: ["people relax humour"] }, "same words", "another accepted order with different words"],
    [{ ...good.word_formation, root: "" }, "root word", "word formation without its root"],
    [{ ...good.odd_one_out, options: ["a", "b"] }, "at least 3", "odd one out with 2 words"],
    [{ ...good.matching, prompt: "gag" }, "Ambiguous", "a matching pair whose partner is already used in the unit"],
    [{ ...good.synonym_antonym, relation: "definition" }, "synonym or an antonym", "synonym/antonym without the relation"],
    [{ ...good.multiple_choice, explanation: "" }, "explanation before publishing", "publishing without an explanation"],
    [{ ...good.multiple_choice, unit: 12 }, "unit", "a unit outside 1 to 10"],
    [{ qtype: "essay", unit: 2 }, "question type", "an unknown type"],
  ];
  for (const [q, needle, label] of bad) {
    const e = await errorOf(q);
    ok(e.includes(needle), `rejected: ${label}${e.includes(needle) ? "" : ` (got: ${e || "saved!"})`}`);
  }
  ok((await errorOf({ ...good.multiple_choice, status: "draft", explanation: "" })) === "", "a draft may be saved without an explanation");

  // Stored form
  const stored = await asAdmin(() => db.query("select q.id, q.kind, q.skill, q.payload, k.answer from public.gz_questions q join public.gz_question_keys k on k.question_id = q.id where q.unit = 2"));
  const byId = new Map(stored.rows.map((r) => [r.id, r]));
  ok(byId.get(ids.true_false).kind === "choice" && byId.get(ids.true_false).answer[0] === "t", "true/false is stored as a choice with the right key");
  ok(byId.get(ids.fill_blank).kind === "text" && byId.get(ids.word_formation).kind === "text", "typed answers are stored as text questions");
  ok(byId.get(ids.sentence_order).kind === "order" && byId.get(ids.sentence_order).answer[0] === "Humour helps people relax", "sentence ordering stores the sentence as its answer");
  ok(byId.get(ids.guess_word).payload.mask === "c__e__a_", `guess the word gets an automatic pattern (${byId.get(ids.guess_word).payload.mask})`);
  ok(byId.get(ids.synonym_antonym).skill === "synonym" && byId.get(ids.matching).skill === "definition", "matching pairs keep their relation");

  // --- Placements and stages ------------------------------------------------------
  const place = (id, stage) => asAdmin(() => err(one("select public.gz_admin_save_question($1::jsonb) as j",
    [JSON.stringify({ ...good[Object.keys(ids).find((k) => ids[k] === id)], id, placements: [{ game: "lost-treasure", stage }] })])));
  ok((await place(ids.matching, 3))?.includes("matching stage"), "a matching question cannot go in a one-at-a-time stage");
  ok((await place(ids.fill_blank, 1))?.includes("matching boards"), "a typed question cannot go on a matching board");
  // Unit 2 adventure: 4 pairs on stage 1, new types in stages 2-4, stage 5 left empty.
  await asAdmin(async () => {
    for (const [w, d] of [["joke", "something said to make people laugh"], ["laugh", "the sound you make when something is funny"]]) {
      const r = await save({ qtype: "matching", unit: 2, difficulty: "easy", prompt: w, pair: d, explanation: w, status: "published", placements: [{ game: "lost-treasure", stage: 1 }] });
      ids[w] = r.id;
    }
  });
  const placements = [[ids.matching, 1], [ids.synonym_antonym, 1], [ids.guess_word, 2], [ids.sentence_order, 3], [ids.fill_blank, 3], [ids.true_false, 4], [ids.word_formation, 4]];
  for (const [id, st] of placements) ok((await place(id, st)) === null, `question ${id} placed in stage ${st}`);
  await asAdmin(() => db.query("update public.gz_stages set need = 2 where game_id = 'lost-treasure' and stage in (2, 3, 4)"));

  // --- A student plays unit 2 with the new types -----------------------------------
  const keys2 = new Map((await db.query("select question_id, answer from public.gz_question_keys")).rows.map((r) => [r.question_id, r.answer]));
  const kinds2 = new Map((await db.query("select id, kind, payload from public.gz_questions")).rows.map((r) => [r.id, r]));
  await as(E, async () => {
    const s = await one("select public.gz_start('lost-treasure', 2, 'easy', false) as j");
    ok(JSON.stringify(s.stage_plan) === "[1,2,3,4]", `the adventure leaves out the stage without questions (plan ${JSON.stringify(s.stage_plan)})`);
    ok(s.stages.length === 5 && s.stages[0].title === "The Word Hunter", "the session carries the stage titles from the database");
    let last, sawOrder = false, sawText = false, n = 0;
    while (true) {
      const r = await one("select public.gz_next_round($1) as j", [s.id]);
      if (!r.round) break;
      if (++n > 50) throw new Error("too many rounds");
      for (const q of r.round.questions) {
        if (q.answered) continue;
        const info = kinds2.get(q.id);
        let resp = [keys2.get(q.id)[0]];
        if (info.kind === "order") {
          sawOrder = true;
          ok(JSON.stringify(q.payload.tokens) !== JSON.stringify(info.payload.tokens) && q.payload.tokens.length === 4, "sentence parts are never served in the right order");
          ok(!JSON.stringify(q).includes("Humour helps people relax"), "the served question does not contain the answer");
          resp = ["humour helps people relax."];
        }
        if (info.kind === "text") { sawText = true; resp = [keys2.get(q.id).at(-1).toUpperCase()]; }
        if (info.kind === "choice") resp = [keys2.get(q.id)[0]];
        last = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, JSON.stringify(resp)]);
        if (info.kind === "order" || info.kind === "text") ok(last.correct, `${info.kind} answer graded correct (case, punctuation and other accepted answers allowed)`);
      }
    }
    ok(sawOrder && sawText, "the adventure served the sentence-ordering and typed questions");
    ok(last?.game_complete && last.session.keys === 4 && last.session.status === "finished", `the adventure ends after the 4 playable stages (${last?.session.keys} keys)`);
    ok(last.new_badge_info.some((b) => b.title === "Treasure Hunter"), "new badges come with their title");
    const wrong = await one("select public.gz_start('lost-treasure', 2, 'easy', true) as j");
    const r = await one("select public.gz_next_round($1) as j", [wrong.id]);
    const res = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [wrong.id, r.round.questions[0].id, JSON.stringify(["nope"])]);
    ok(res.correct === false && res.points === 0, "a wrong answer gives no points and is not an error");
  });

  // --- Rewards: new values apply from now on, history untouched ---------------------
  const before = await one("select coalesce(sum(amount),0)::int from public.gz_xp_events");
  await asAdmin(() => db.query("update public.gz_reward_rules set value = 25 where game_id = 'lost-treasure' and rule = 'correct'"));
  ok((await one("select coalesce(sum(amount),0)::int from public.gz_xp_events")) === before, "changing an XP value does not touch XP already earned");
  await asAdmin(() => db.query("insert into public.gz_badge_defs (id, title, rule, threshold, game_id) values ('xp_climber', 'XP Climber', 'xp_total', 1, null)"));
  await asAdmin(async () => {
    const r = await save({ qtype: "multiple_choice", unit: 2, difficulty: "easy", prompt: "Which one is a comedian's job?", options: ["make people laugh", "fly planes"], correct: 0, explanation: "Comedians make people laugh.", status: "published", placements: [{ game: "lost-treasure", stage: 5 }] });
    ids.newMc = r.id;
  });
  const keys3 = new Map((await db.query("select question_id, answer from public.gz_question_keys")).rows.map((r) => [r.question_id, r.answer]));
  await as(E, async () => {
    const s = await one("select public.gz_start('lost-treasure', 2, 'easy', true) as j");
    ok(JSON.stringify(s.stage_plan) === "[1,2,3,4,5]", "a newly filled stage joins new adventures");
    let r = await one("select public.gz_next_round($1) as j", [s.id]);
    let last, guard = 0, sawNew = false;
    while (r.round && guard++ < 60) {
      for (const q of r.round.questions) {
        if (q.answered) continue;
        last = await one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, q.id, JSON.stringify([keys3.get(q.id)[0]])]);
        if (q.id === ids.newMc) { sawNew = true; ok(last.xp.correct === 25, `a new question pays the new XP value (${last.xp.correct})`); }
      }
      r = await one("select public.gz_next_round($1) as j", [s.id]);
    }
    ok(sawNew, "the new stage-5 question was served");
    ok(last.new_badges.includes("xp_climber"), "an achievement badge (XP threshold) is awarded on the server");
  });
  const dupXp = await one("select count(*)::int from (select user_id, reason, ref from public.gz_xp_events group by 1,2,3 having count(*) > 1) x");
  ok(dupXp === 0, "still no XP recorded twice");

  // --- Stage switches, unit switches, game switches ----------------------------------
  await asAdmin(() => db.query("update public.gz_stages set is_active = false where game_id = 'lost-treasure' and stage = 4"));
  await as(E, async () => {
    const s = await one("select public.gz_start('lost-treasure', 2, 'easy', true) as j");
    ok(!s.stage_plan.includes(4), "a stage switched off is left out of new adventures");
  });
  await asAdmin(() => db.query("update public.gz_stages set is_active = true where game_id = 'lost-treasure' and stage = 4"));
  await asAdmin(() => db.query("update public.gz_units set is_active = false where unit = 2"));
  ok((await as(E, () => err(db.query("select public.gz_start('lost-treasure', 2, 'easy', true)"))))?.includes("no_questions"), "a unit switched off cannot be started");
  await asAdmin(() => db.query("update public.gz_units set is_active = true where unit = 2"));
  await asAdmin(() => db.query("update public.gz_games set is_active = false where id = 'lost-treasure'"));
  ok((await as(E, () => err(db.query("select public.gz_start('lost-treasure', 2, 'easy', true)"))))?.includes("no_game"), "a game switched off cannot be started");
  ok((await asAdmin(() => err(db.query("select public.gz_start('lost-treasure', 1, 'easy', false)")))) === null, "an admin can still preview a game that is switched off");
  await asAdmin(() => db.query("update public.gz_games set is_active = true where id = 'lost-treasure'"));

  // --- Fixed order -------------------------------------------------------------------
  await asAdmin(async () => {
    await db.query("update public.gz_stages set order_mode = 'fixed' where game_id = 'lost-treasure' and stage = 4");
    await db.query("select public.gz_admin_set_stage_questions('lost-treasure', 4, 2, $1)", [[ids.word_formation, ids.true_false]]);
  });
  const order = await asAdmin(() => db.query("select gq.question_id from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id where gq.game_id = 'lost-treasure' and gq.stage = 4 and q.unit = 2 order by gq.position"));
  ok((await one("select count(*)::int from public.gz_game_questions gq join public.gz_questions q on q.id = gq.question_id where gq.stage = 4 and q.unit = 1")) > 0,
    "ordering one unit's stage leaves the other units' questions in place");
  ok(order.rows.map((r) => r.question_id).join() === [ids.word_formation, ids.true_false].join(), "the teacher's order is saved");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_set_stage_questions('lost-treasure', 4, 2, $1)", [[ids.matching]]))))?.includes("matching stage"),
    "a matching question cannot be put in a one-at-a-time stage from the stage page either");

  // --- Delete protection, duplicate -------------------------------------------------
  ok((await asAdmin(() => err(db.query("select public.gz_admin_delete_question('u1-def-e1')"))))?.includes("in_use"), "a question students have answered cannot be deleted");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_delete_game('lost-treasure')"))))?.includes("in_use"), "a game students have played cannot be deleted");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_delete_badge('treasure_hunter')"))))?.includes("in_use"), "an earned badge cannot be deleted");
  const copy = await asAdmin(() => one("select public.gz_admin_duplicate_question($1) as id", [ids.multiple_choice]));
  const copyRow = await asAdmin(() => db.query("select status from public.gz_questions where id = $1", [copy]));
  ok(copyRow.rows[0]?.status === "draft", "a duplicated question starts as a draft");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_delete_question($1)", [copy])))) === null, "an unused question can be deleted");
  await asAdmin(() => db.query("select public.gz_admin_duplicate_game('lost-treasure', 'treasure-two', 'Treasure Two')"));
  const g2 = await asAdmin(() => db.query("select (select count(*)::int from public.gz_stages where game_id = 'treasure-two') as st, (select count(*)::int from public.gz_game_questions where game_id = 'treasure-two') as q, (select title from public.gz_stages where game_id = 'treasure-two' and stage = 2) as t2, (select value from public.gz_reward_rules where game_id = 'treasure-two' and rule = 'correct') as xp"));
  ok(g2.rows[0].st === 5 && g2.rows[0].q > 100 && g2.rows[0].t2 === "The Secret Code" && g2.rows[0].xp === 25, "a duplicated game copies its stages, questions and XP values");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_duplicate_game('lost-treasure', 'treasure-two', 'x')"))))?.includes("already uses"), "two games cannot share an address");
  ok((await one("select thumbnail_path from public.gz_games where id = 'treasure-two'")) === null, "a duplicated game starts without the original's picture");
  await asAdmin(() => db.query("insert into public.gz_games (id, title) values ('empty-game', 'Empty')"));
  ok((await asAdmin(() => one("select count(*)::int from public.gz_stages where game_id = 'empty-game'"))) === 5, "a new game gets its five stages");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_delete_game('empty-game')")))) === null, "an unplayed game can be deleted");

  // --- Bulk status ---------------------------------------------------------------------
  const draftId = await asAdmin(() => save({ ...good.odd_one_out, prompt: "Which is not a feeling?", status: "draft", explanation: "" }).then((r) => r.id));
  const st = await asAdmin(() => one("select public.gz_admin_set_status($1, 'published') as j", [[draftId, ids.multiple_choice]]));
  ok(st.refused.length === 1 && st.refused[0].id === draftId, "bulk publish refuses a question without an explanation, and says which");
  const arch = await asAdmin(() => one("select public.gz_admin_set_status($1, 'archived') as j", [[ids.multiple_choice]]));
  ok(arch.changed === 1, "bulk archive works");
  ok((await as(B, () => err(db.query("select public.gz_admin_set_status($1, 'archived')", [[ids.true_false]]))))?.includes("not_allowed"), "a student cannot change question status");

  // --- CSV check and import ------------------------------------------------------------
  const rows = [
    { qtype: "multiple_choice", unit: 3, difficulty: "easy", prompt: "School subject with numbers?", options: ["maths", "art"], correct: 0, explanation: "Maths.", status: "published" },
    { qtype: "multiple_choice", unit: 3, difficulty: "easy", prompt: "School subject with numbers?", options: ["maths", "art"], correct: 0, explanation: "Maths.", status: "published" },
    { qtype: "multiple_choice", unit: 3, difficulty: "easy", prompt: "No answer marked", options: ["a", "b"], explanation: "x", status: "published" },
    { qtype: "fill_blank", unit: 3, difficulty: "easy", prompt: "I go to ___ every day.", answers: ["school"], status: "published" },
    { qtype: "true_false", unit: 3, difficulty: "easy", prompt: "Pupils learn at school.", truth: "true", explanation: "Yes.", status: "draft" },
  ];
  const csvCheck = await asAdmin(() => one("select public.gz_admin_check_questions($1::jsonb) as j", [JSON.stringify(rows)]));
  ok(csvCheck.length === 5, "the check reports every row");
  ok(csvCheck[1].duplicate && csvCheck[1].warnings.some((w) => w.includes("row 1")), "a repeated row is flagged as a duplicate");
  ok(csvCheck[2].errors.some((e) => e.includes("correct")), "a row without its answer is flagged");
  ok(csvCheck[3].errors.some((e) => e.includes("explanation")), "a published row without an explanation is flagged");
  const imp = await asAdmin(() => one("select public.gz_admin_import_questions($1::jsonb, false) as j", [JSON.stringify(rows)]));
  ok(imp.created === 2 && imp.skipped.length === 3 && imp.rows === 5, `import: ${imp.created} added, ${imp.skipped.length} skipped with reasons, none silently dropped`);
  ok(imp.skipped.every((s) => s.reason.length > 0), "each skipped row says why");

  // --- CSV file → check → import (the admin screen's own code) ----------------------------
  const { createJiti } = await import("jiti");
  const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1") } });
  const csv = await jiti.import("../../src/lib/game-zone/csv.ts");
  const tpl = csv.TEMPLATE_ROWS.map((r, i) => csv.rowToPayload(r, i + 2));
  ok(tpl.every((r) => r.errors.length === 0 && r.payload), "every template row reads without local errors");
  const tplCheck = await asAdmin(() => one("select public.gz_admin_check_questions($1::jsonb) as j", [JSON.stringify(tpl.map((r) => r.payload))]));
  const tplBad = tplCheck.filter((c) => c.errors.length);
  ok(tplBad.length === 0, `the database accepts all ${tpl.length} template rows (one per type)${tplBad.length ? ": " + JSON.stringify(tplBad) : ""}`);
  // A teacher's file saved by French Excel: semicolons, quotes, a BOM, CRLF, an unknown column.
  const file = "\uFEFFtype;unit;difficulty;status;prompt;options;correct;explanation;notes\r\n" +
    'multiple_choice;4;easy;published;"Recycling helps the planet; true?";yes | no;yes;"It saves ""resources""";x\r\n' +
    "true_false;4;easy;draft;The sun is cold.;;faux;It is hot.;\r\n" +
    "multiple_choice;4;easy;draft;Which?;a | b;c;;\r\n" +
    "riddle;12;easy;draft;?;;;;\r\n";
  const parsed = csv.parseCsv(file);
  ok(parsed.delimiter === ";" && parsed.rows.length === 4 && parsed.rows[0][4] === "Recycling helps the planet; true?" && parsed.rows[0][7] === 'It saves "resources"',
    "CSV parser: semicolons, quoted cells, doubled quotes, BOM and CRLF");
  ok(csv.checkHeader(parsed.header).warnings.some((w) => w.includes("notes")), "an unknown column is reported, not silently used");
  const objs = parsed.rows.map((cells) => Object.fromEntries(parsed.header.map((h, i) => [h, cells[i] ?? ""])));
  const pr = objs.map((r, i) => csv.rowToPayload(r, i + 2));
  ok(pr[0].payload?.correct === 0 && pr[1].payload?.truth === false, "correct choice by text, and “faux” read as false");
  ok(pr[2].errors.some((e) => e.includes("not one of the options")) && pr[2].warnings.includes("No explanation."), "a correct answer that is not an option is an error; a missing explanation is flagged");
  ok(pr[3].errors.some((e) => e.includes("Unknown type")) && pr[3].errors.some((e) => e.includes("Unit")), "unknown type and bad unit are both reported");
  const exportRow = csv.formToRow(await asAdmin(() => one("select public.gz_admin_form($1) as j", [ids.multiple_choice])));
  const again = csv.rowToPayload(Object.fromEntries(Object.entries(exportRow)), 2);
  const rebuilt = await asAdmin(() => one("select public.gz_admin_build($1::jsonb) as j", [JSON.stringify(again.payload)]));
  const original = { payload: await one("select payload from public.gz_questions where id = $1", [ids.multiple_choice]) };
  ok(rebuilt.errors.length === 0 && JSON.stringify(rebuilt.row.payload) === JSON.stringify(original.payload), `export → import round trip keeps the question unchanged${rebuilt.errors.length || JSON.stringify(rebuilt.row.payload) !== JSON.stringify(original.payload) ? " " + JSON.stringify({ exportRow, payload: again.payload, errors: again.errors, b: rebuilt.errors, got: rebuilt.row?.payload, want: original.payload }) : ""}`);
  ok(!("placements" in (csv.rowToPayload({ ...exportRow, stages: "" }, 2).payload ?? {})), "an empty stages cell leaves the question's stages alone");

  // --- Student Progress and Analytics (real data only) -------------------------------------
  ok((await as(B, () => err(db.query("select public.gz_admin_students(null, null)"))))?.includes("not_allowed"), "a student cannot list students");
  ok((await as(B, () => err(db.query("select public.gz_admin_analytics('lost-treasure', 30)"))))?.includes("not_allowed"), "a student cannot read analytics");
  ok((await as(A, () => err(db.query("select public.gz_admin_student($1)", [B]))))?.includes("not_allowed"), "a student cannot read another student's record");
  const studs = await asAdmin(() => one("select public.gz_admin_students('lost-treasure', null, 25, 0) as j"));
  const sa = studs.rows.find((r) => r.id === A);
  const realA = await one("select count(*)::int as n from public.gz_sessions where user_id = $1 and game_id = 'lost-treasure'", [A]);
  const xpA = await one("select coalesce(sum(x.amount),0)::int from public.gz_xp_events x join public.gz_sessions s on s.id = x.session_id where x.user_id = $1 and s.game_id = 'lost-treasure'", [A]);
  ok(sa && sa.adventures === realA && sa.xp === xpA, `student list matches the data (A: ${sa?.adventures} adventures, ${sa?.xp} XP)`);
  ok((await asAdmin(() => one("select public.gz_admin_students(null, 'zzz-nobody', 25, 0) as j"))).total === 0, "search with no match gives an empty list");
  const rec = await asAdmin(() => one("select public.gz_admin_student($1) as j", [A]));
  ok(rec.sessions.length === (await one("select count(*)::int from public.gz_sessions where user_id = $1", [A])) && rec.by_unit.length > 0 && Array.isArray(rec.missed), "a student's record lists every adventure, units and missed questions");
  const an = await asAdmin(() => one("select public.gz_admin_analytics('lost-treasure', 30) as j"));
  const realTotal = await one("select count(*)::int from public.gz_sessions where game_id = 'lost-treasure'");
  ok(an.totals.adventures === realTotal && an.per_day.length === 30 && an.by_stage.length > 0, `analytics count every adventure (${an.totals.adventures}) over 30 days`);
  ok(an.per_day.reduce((t, d) => t + d.adventures, 0) === realTotal, "daily figures add up to the total");
  const empty = await asAdmin(() => one("select public.gz_admin_analytics('treasure-two', 7) as j"));
  ok(empty.totals.adventures === 0 && empty.per_day.length === 7 && empty.hardest.length === 0, "a game nobody played gives zeros, not errors");

  // --- Audit log ---------------------------------------------------------------------------
  const log = await asAdmin(() => db.query("select action, entity, admin_id from public.gz_admin_log where id > $1", [logStart]));
  ok(log.rows.length > 20 && log.rows.every((r) => r.admin_id === D), `every admin change is in the audit log (${log.rows.length} entries, all by the admin)`);
  ok(log.rows.some((r) => r.entity === "reward_rules" && r.action === "update") && log.rows.some((r) => r.action === "import"), "reward changes and imports are logged");

  // --- Overview figures ----------------------------------------------------------------
  const stats = await asAdmin(() => one("select public.gz_admin_stats('lost-treasure') as j"));
  ok(stats.questions.total > 120 && stats.by_unit.length === 10 && stats.readiness.length === 50 && stats.players >= 3 && stats.recent.length === 8,
    `overview figures: ${stats.questions.total} questions, ${stats.players} players, ${stats.xp_total} XP, ${stats.answers.total} answers`);
  const r1 = stats.readiness.filter((r) => r.unit === 1);
  ok(r1.every((r) => r.published >= r.need), `unit 1 has enough questions in every stage (${r1.map((r) => r.published).join("/")})`);
  ok((await as(B, () => err(db.query("select public.gz_admin_stats('lost-treasure')"))))?.includes("not_allowed"), "a student cannot read the overview figures");

  // Game 01 questions still all published and placed
  ok((await one("select count(*)::int from public.gz_questions where id like 'u1-%' and status = 'published'")) === 120, "the 120 Unit 1 questions stay published");
  return failures;
}
