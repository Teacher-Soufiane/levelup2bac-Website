// SQL tests for Game Admin part 3: question media (picture, sound, example
// sentence) and the all-or-nothing bulk creator. Run by test-sql.mjs after the
// admin tests, in the same in-memory database. Uses Unit 7 and its own game.

export async function bulkTests({ db, as, one, err, ok: check }) {
  let failures = 0;
  const ok = (c, m) => { if (!check(c, m)) failures++; };
  const D = "44444444-4444-4444-4444-444444444444"; // admin (created by the admin tests)
  const S = "66666666-6666-6666-6666-666666666666"; // student
  await db.exec(`insert into auth.users values ('${S}', 's@x'); insert into public.profiles (id, email, role) values ('${S}', 's@x', 'student');`);
  const asAdmin = (fn) => as(D, fn);
  const j = (v) => JSON.stringify(v);
  const bulk = (items, status, batch, keep = false) =>
    one("select public.gz_admin_bulk_create($1::jsonb, $2, $3::uuid, $4) as j", [j(items), status, batch, keep]);
  const uuid = () => crypto.randomUUID();

  await asAdmin(() => db.query("insert into public.gz_games (id, title, is_published, units) values ('media-test', 'Media test', true, '{7}')"));
  const before = await one("select md5(string_agg(id || payload::text || explanation || status, ',' order by id)) from public.gz_questions where unit = 1");
  const answersBefore = await one("select count(*)::int from public.gz_answers");
  const xpBefore = await one("select coalesce(sum(amount), 0)::int from public.gz_xp_events");

  // --- Media: checked, stored, optional -------------------------------------------------
  const mc = (prompt, extra = {}) => ({ qtype: "multiple_choice", unit: 7, difficulty: "easy", prompt, options: ["vote", "sleep", "travel"], correct: 0,
    explanation: "Citizens vote in elections.", status: "published", ...extra });
  const withMedia = mc("What do citizens do in elections?", { media: { image: "q/0b5f6c2e-1a2b.webp", audio: "q/0b5f6c2e-1a2c.mp3", example: "  Every citizen should   vote. " } });
  const saved = await asAdmin(() => one("select public.gz_admin_save($1::jsonb) as j", [j(withMedia)]));
  const media = await one("select media from public.gz_questions where id = $1", [saved.id]);
  ok(media.image === "q/0b5f6c2e-1a2b.webp" && media.audio === "q/0b5f6c2e-1a2c.mp3" && media.example === "Every citizen should vote.", "picture, sound and example are stored (example tidied)");
  const form = await asAdmin(() => one("select public.gz_admin_form($1) as j", [saved.id]));
  ok(form.media?.example === "Every citizen should vote.", "the editor gets the media back");
  const bad = await asAdmin(() => err(db.query("select public.gz_admin_save($1::jsonb)", [j(mc("Bad path?", { media: { image: "../../secret.png" } }))])));
  ok(bad?.includes("picture could not be used"), "a picture outside the media folder is refused");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_save($1::jsonb)", [j(mc("Bad key?", { media: { video: "x" } }))]))))?.includes("not valid"), "unknown media is refused");
  ok((await asAdmin(() => err(db.query("select public.gz_admin_save($1::jsonb)", [j(mc("Long?", { media: { example: "x".repeat(301) } }))]))))?.includes("too long"), "an example over 300 characters is refused");
  const plain = await asAdmin(() => one("select public.gz_admin_save($1::jsonb) as j", [j(mc("Who can vote in Morocco?", { options: ["adults", "babies"], explanation: "Adults vote." }))]));
  ok(j(await one("select media from public.gz_questions where id = $1", [plain.id])) === "{}", "media is optional");
  await asAdmin(() => one("select public.gz_admin_save($1::jsonb) as j", [j({ ...withMedia, id: saved.id, media: undefined, explanation: "Voting is a civic duty." })]));
  ok((await one("select media ->> 'example' from public.gz_questions where id = $1", [saved.id])) === "Every citizen should vote.", "saving without media keeps the media");
  await asAdmin(() => one("select public.gz_admin_save($1::jsonb) as j", [j({ ...withMedia, id: saved.id, media: { example: "Citizens vote." } })]));
  ok(j(await one("select media from public.gz_questions where id = $1", [saved.id])) === j({ example: "Citizens vote." }), "removing the picture and sound clears them");
  await asAdmin(() => one("select public.gz_admin_save($1::jsonb) as j", [j({ ...withMedia, id: saved.id })]));
  const copy = await asAdmin(() => one("select public.gz_admin_duplicate_question($1) as j", [saved.id]));
  ok((await one("select media ->> 'image' from public.gz_questions where id = $1", [copy])) === "q/0b5f6c2e-1a2b.webp", "a duplicated question keeps its media");
  await asAdmin(() => db.query("select public.gz_admin_delete_question($1)", [copy]));
  ok((await as(S, () => err(db.query("select public.gz_admin_save($1::jsonb)", [j(mc("Student?"))]))))?.includes("not_allowed"), "a student cannot save with the new save");

  // --- The student sees the picture and sound, and the example only after answering ----------
  await asAdmin(() => db.query("select public.gz_admin_set_stage_questions('media-test', 2, 7, $1)", [[saved.id, plain.id]]));
  const s = await as(S, () => one("select public.gz_start('media-test', 7, 'easy', true) as j"));
  const round = await as(S, () => one("select public.gz_next_round($1) as j", [s.id]));
  const served = round.round.questions.find((q) => q.id === saved.id) ?? round.round.questions[0];
  const raw = JSON.stringify(round);
  ok(!raw.includes("Every citizen should vote") && served.media && !("example" in served.media), "the example sentence is not sent before answering");
  ok(served.id !== saved.id || served.media.has_example === true, "the game is told an example will follow");
  if (served.id === saved.id) ok(served.media.image === "q/0b5f6c2e-1a2b.webp" && served.media.audio === "q/0b5f6c2e-1a2c.mp3", "the picture and sound are sent with the question");
  else ok(j(served.media) === "{}", "a question without media is sent with empty media");
  ok(j(await as(S, () => one("select public.gz_after_answer($1, $2) as j", [s.id, served.id]))) === "null", "no example before the answer is given");
  await as(S, () => one("select public.gz_answer($1, $2, $3::jsonb) as j", [s.id, served.id, j(["wrong"])]));
  const after = await as(S, () => one("select public.gz_after_answer($1, $2) as j", [s.id, served.id]));
  ok(after && "example" in after, "after answering, the example can be shown");
  ok(j(await as(D, () => one("select public.gz_after_answer($1, $2) as j", [s.id, served.id]))) === "null", "another person cannot read a student's examples");

  // --- Bulk creator: all or nothing ----------------------------------------------------------
  const batchItems = Array.from({ length: 50 }, (_, i) => ({
    qtype: "multiple_choice", unit: 7, difficulty: ["easy", "medium", "hard"][i % 3], area: "vocabulary",
    prompt: `Bulk question number ${i + 1}: which word fits?`, options: [`right ${i}`, `wrong ${i}`, `other ${i}`], correct: 0,
    explanation: `Because right ${i} fits.`, placements: [{ game: "media-test", stage: 2 }, { game: "media-test", stage: 3 }],
  }));
  const mixed = await asAdmin(() => bulk([{ ...batchItems[0], prompt: "Mixed one?", explanation: "", status: "draft" }, { ...batchItems[0], prompt: "Mixed two?", status: "draft" }, { ...batchItems[0], prompt: "Mixed three?" }], "published", uuid()));
  ok(mixed.published === 1 && mixed.drafts === 2 && (await one("select count(*)::int from public.gz_questions where id = any($1) and status = 'draft'", [mixed.ids])) === 2,
    "when publishing, rows marked as drafts (e.g. no explanation yet) stay drafts in the same save");
  const allDraft = await asAdmin(() => bulk([{ ...batchItems[0], prompt: "Draft only?", status: "published" }], "draft", uuid()));
  ok(allDraft.drafts === 1 && allDraft.published === 0, "saving as drafts never publishes a row");
  const countQ = () => one("select count(*)::int from public.gz_questions where unit = 7");
  const n0 = await countQ();
  const withBad = [...batchItems.slice(0, 9), { ...batchItems[9], correct: null }];
  const badErr = await asAdmin(() => err(bulk(withBad, "published", uuid())));
  ok(badErr?.includes("Nothing was saved") && badErr.includes("Question 10"), "one invalid question stops the whole batch and is named");
  ok((await countQ()) === n0, "after a refused batch, nothing was saved");
  const noExpl = await asAdmin(() => err(bulk([{ ...batchItems[0], explanation: "" }], "published", uuid())));
  ok(noExpl?.includes("explanation"), "publishing without an explanation is refused");
  const ten = await asAdmin(() => bulk(batchItems.slice(0, 10), "draft", uuid()));
  ok(ten.created === 10 && (await one("select count(*)::int from public.gz_questions where id = any($1) and status = 'draft'", [ten.ids])) === 10, "10 questions saved as drafts");
  const dupErr = await asAdmin(() => err(bulk(batchItems.slice(0, 2), "draft", uuid())));
  ok(dupErr?.includes("duplicates") && (await countQ()) === n0 + 10, "a batch with questions already in the bank is refused, nothing saved");
  const batch = uuid();
  const fifty = await asAdmin(() => bulk(batchItems.slice(10).concat(batchItems.slice(10, 11).map((x) => ({ ...x, prompt: "Bulk extra: which word fits?" }))), "published", batch));
  ok(fifty.created === 41, `41 more published in one batch (${fifty.created})`);
  const again = await asAdmin(() => err(bulk(batchItems.slice(10), "published", batch)));
  ok(again?.includes("already saved") && (await countQ()) === n0 + 51, "the same batch cannot be imported twice");
  const placed = await one("select count(*)::int from public.gz_game_questions where question_id = any($1)", [fifty.ids]);
  ok(placed === 82, `each question is placed in both chosen stages, once (${placed} placements)`);
  const boardErr = await asAdmin(() => err(bulk([{ ...batchItems[0], prompt: "Board?", placements: [{ game: "media-test", stage: 1 }] }], "draft", uuid())));
  ok(boardErr !== null && (await countQ()) === n0 + 51, "a multiple-choice question cannot go in a matching-board stage");
  ok((await as(S, () => err(bulk(batchItems.slice(0, 1), "draft", uuid()))))?.includes("not_allowed"), "a student cannot use the bulk creator");
  const kept = await asAdmin(() => bulk([batchItems[0]], "draft", uuid(), true));
  ok(kept.created === 1, "a duplicate can be kept on purpose");
  const log = await one("select count(*)::int from public.gz_admin_log where entity_id like 'bulk:%'");
  ok(log === 5, `each bulk save is one entry in the activity log (${log})`);

  // --- Pasted text parser → database ------------------------------------------------------
  const { createJiti } = await import("jiti");
  const jiti = createJiti(import.meta.url, { alias: { "@": new URL("../../src", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1") } });
  const bulkLib = await jiti.import("../../src/lib/game-zone/bulk.ts");
  const admin = await jiti.import("../../src/lib/game-zone/admin.ts");
  const csv = await jiti.import("../../src/lib/game-zone/csv.ts");
  const settings = { qtype: "multiple_choice", unit: 4, area: "vocabulary", difficulty: "medium", status: "draft", relation: "synonym",
    placements: [{ game: "media-test", stage: 2 }] };
  await asAdmin(() => db.query("update public.gz_games set units = '{4,7}' where id = 'media-test'"));
  const parse = (text, over = {}) => bulkLib.parsePastedText(text, { ...settings, ...over });
  const payloads = (items) => items.map((i) => admin.formPayload(admin.normalizeForm(i.form)));
  const problems = (it) => bulkLib.localProblems(it.form).filter((p) => p.blocking).map((p) => p.code);

  const ex = parse(bulkLib.PASTE_EXAMPLE);
  ok(ex.items.length === 2 && ex.items[0].form.prompt === 'Choose the synonym of "ambition".' && ex.items[0].form.options.length === 4 && ex.items[0].form.correct === 0
    && ex.items[1].form.correct === 1 && ex.items[1].form.explanation.startsWith("Selfish") && ex.notes.length === 0 && ex.items.every((i) => i.notes.length === 0),
    "the documented example is read: 2 questions, choices, answers A and B, explanations");
  ok(ex.items.every((i) => i.form.unit === 4 && i.form.difficulty === "medium" && i.form.placements[0].stage === 2), "shared settings are applied to every question");

  const mcBlock = (n, key = "B", expl = true) => `QUESTION ${n}: Sustainable word number ${n}: which one fits?\nA. wrong ${n}\nB. right ${n}\nC. other ${n}\nD. last ${n}\nCORRECT ANSWER: ${key}\n${expl ? `EXPLANATION: Because right ${n} fits.\n` : ""}`;
  const tenP = parse(Array.from({ length: 10 }, (_, i) => mcBlock(i + 1)).join("\n"));
  ok(tenP.items.length === 10 && tenP.items.every((i) => i.form.correct === 1 && problems(i).length === 0), "10 pasted questions are read with no problem");
  const fiftyP = parse(Array.from({ length: 50 }, (_, i) => mcBlock(i + 1)).join("\n\n"), { difficulty: "hard" });
  ok(fiftyP.items.length === 50 && fiftyP.items.every((i) => problems(i).length === 0), "50 pasted questions are read with no problem");
  const checked = await asAdmin(() => one("select public.gz_admin_check($1::jsonb) as j", [j(payloads(fiftyP.items))]));
  ok(checked.length === 50 && checked.every((c) => c.errors.length === 0 && !c.duplicate), "the database accepts all 50 parsed questions");
  const res50 = await asAdmin(() => bulk(payloads(fiftyP.items).map((x) => ({ ...x, status: "published" })), "published", uuid()));
  ok(res50.created === 50 && (await one("select count(*)::int from public.gz_questions where id = any($1) and status = 'published' and difficulty = 'hard' and unit = 4", [res50.ids])) === 50,
    "50 parsed questions are published in one go");

  const missing = parse(`${mcBlock(1)}\nQUESTION 2: No key here?\nA. yes\nB. no\nEXPLANATION: x\n\nQUESTION 3: No choices?\nCORRECT ANSWER: A\n\nQUESTION 4:\nA. one\nB. two\nCORRECT ANSWER: A`);
  ok(missing.items[1].form.correct === null && problems(missing.items[1]).includes("correct"), "a question without an answer key is flagged, not guessed");
  ok(problems(missing.items[2]).includes("options") && missing.items[2].notes.some((n) => n.field === "options"), "an answer without choices is flagged");
  ok(problems(missing.items[3]).includes("text"), "a question without text is flagged");
  ok(bulkLib.localProblems(missing.items[1].form).some((p) => p.code === "explanation") === false && bulkLib.localProblems(missing.items[2].form).some((p) => p.code === "explanation"),
    "a missing explanation is reported");

  const amb = parse(`Q1: Pick one\nA. x\nB. y\nC. z\nCORRECT ANSWER: A, C\nQ2: Pick one\nA. x\nB. y\nCORRECT ANSWER: E\nQ3: Pick one\nA. x\nB. *y\nC. *z\nQ4: Pick one\nA. x\nB. y\nCORRECT ANSWER: B. x\nQ5: Pick one\nA. x\nB. *y\nCORRECT ANSWER: B\nQ6: Pick one\nA. sun\nB. moon\nCORRECT ANSWER: moon`);
  ok(amb.items.slice(0, 4).every((i) => i.form.correct === null && i.notes.some((n) => n.field === "correct")), "ambiguous keys (two letters, unknown letter, two stars, letter/text mismatch) are flagged");
  ok(amb.items[4].form.correct === 1 && amb.items[4].form.options[1] === "y" && amb.items[5].form.correct === 1, "a * mark that agrees, or the exact text of a choice, is accepted");

  const types = parse(`1. Recycling reduces waste.\nTYPE: true/false\nANSWER: false\nEXPLANATION: x\n2. renewable\nTYPE: matching\nMATCH: able to be replaced\n naturally\n3. generous\nTYPE: synonym antonym\nANTONYM: selfish\n4. We / should / save / water\nTYPE: sentence order\n5. Energy from the sun\nTYPE: guess the word\nANSWER: solar | sun power\n6. It is an ___ problem.\nTYPE: word formation\nROOT: environment\nANSWER: environmental\nEXAMPLE: Pollution is an environmental problem.\n7. Odd?\nTYPE: odd one out\nA. sun\nB. coal\nC. wind\nKEY: B\n8. With choices\nTYPE: true/false\nA. True\nB. False\nCORRECT: A`);
  const T = types.items.map((i) => i.form);
  ok(T[0].qtype === "true_false" && T[0].truth === false, "true/false with ANSWER: false");
  ok(T[1].qtype === "matching" && T[1].pair === "able to be replaced naturally", "matching with a definition on two lines");
  ok(T[2].qtype === "synonym_antonym" && T[2].relation === "antonym" && T[2].pair === "selfish", "antonym pair");
  ok(T[3].qtype === "sentence_order" && T[3].tokens.join("|") === "We|should|save|water", "sentence parts split at /");
  ok(T[4].qtype === "guess_word" && T[4].clue === "Energy from the sun" && T[4].answers.join("|") === "solar|sun power", "guess the word with accepted answers");
  ok(T[5].qtype === "word_formation" && T[5].root === "environment" && T[5].answers[0] === "environmental" && T[5].media.example.startsWith("Pollution"), "word formation with root and example");
  ok(T[6].qtype === "odd_one_out" && T[6].correct === 1, "odd one out");
  ok(T[7].truth === true && types.items[7].notes.some((n) => n.field === "type"), "true/false given choices is read but flagged");
  const typeChecks = await asAdmin(() => one("select public.gz_admin_check($1::jsonb) as j", [j(payloads(types.items.slice(0, 7)).map((p) => ({ ...p, placements: [] })))]));
  ok(typeChecks.every((c) => c.errors.length === 0), `the database accepts the parsed questions of 7 types${typeChecks.some((c) => c.errors.length) ? ": " + j(typeChecks.map((c) => c.errors)) : ""}`);

  const before1 = parse(`Here are my questions\n${mcBlock(1)}`);
  ok(before1.notes.length === 1 && before1.items.length === 1, "text before the first question is reported, not dropped silently");
  ok(parse("just some words").notes[0]?.includes("No question found"), "text with no question says so");

  const dupBatch = parse(mcBlock(1) + "\n" + mcBlock(1) + "\n" + mcBlock(2));
  ok(bulkLib.batchDuplicates(dupBatch.items).get(dupBatch.items[1].uid) === 1 && bulkLib.batchDuplicates(dupBatch.items).size === 1, "a question repeated in the batch is marked as a duplicate of the first");
  const dupDb = await asAdmin(() => one("select public.gz_admin_check($1::jsonb) as j", [j(payloads(parse(mcBlock(5)).items))]));
  ok(dupDb[0].duplicate === true, "a question already in the bank is found as a duplicate");

  // Edit before saving: fix the missing key, then save as draft in two stages.
  const fix = parse("QUESTION 1: Which is renewable?\nA. coal\nB. wind\nEXPLANATION: Wind never runs out.");
  ok(problems(fix.items[0]).includes("correct"), "before the edit the question is blocked");
  fix.items[0].form.correct = 1;
  fix.items[0].form.placements = [{ game: "media-test", stage: 2 }, { game: "media-test", stage: 4 }];
  ok(problems(fix.items[0]).length === 0, "after choosing the answer it is ready");
  const fixed = await asAdmin(() => bulk(payloads(fix.items), "draft", uuid()));
  ok(fixed.created === 1 && (await one("select count(*)::int from public.gz_game_questions where question_id = $1", [fixed.ids[0]])) === 2
    && (await one("select status from public.gz_questions where id = $1", [fixed.ids[0]])) === "draft", "the edited question is saved as a draft in both chosen stages");

  // CSV in the bulk creator: rows become forms the same way as the import screen.
  const text = "type,unit,prompt,options,correct,explanation\nmultiple_choice,4,CSV bulk one?,a | b | c,b,Because b.\nmultiple_choice,4,CSV bulk two?,x | y,z,Because.\n";
  const parsedCsv = csv.parseCsv(text);
  const rows = parsedCsv.rows.map((r, i) => csv.rowToPayload(Object.fromEntries(parsedCsv.header.map((h, k) => [h, r[k] ?? ""])), i + 2));
  ok(rows[0].payload && rows[0].payload.correct === 1 && rows[1].errors.length === 1, "CSV rows are read; a wrong answer key is reported");
  const fromCsv = await asAdmin(() => bulk([{ ...rows[0].payload, status: "published" }], "published", uuid()));
  ok(fromCsv.published === 1, "a CSV question is published through the bulk creator");

  // --- History untouched ------------------------------------------------------------------
  ok((await one("select md5(string_agg(id || payload::text || explanation || status, ',' order by id)) from public.gz_questions where unit = 1")) === before, "existing Unit 1 questions are unchanged");
  ok((await one("select count(*)::int from public.gz_answers")) === answersBefore + 1 && (await one("select coalesce(sum(amount), 0)::int from public.gz_xp_events")) === xpBefore,
    "past answers and XP are untouched (only the new test answer was added)");
  return failures;
}
