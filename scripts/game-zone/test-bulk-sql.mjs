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
  ok(log === 3, "each bulk save is one entry in the activity log");

  // --- History untouched ------------------------------------------------------------------
  ok((await one("select md5(string_agg(id || payload::text || explanation || status, ',' order by id)) from public.gz_questions where unit = 1")) === before, "existing Unit 1 questions are unchanged");
  ok((await one("select count(*)::int from public.gz_answers")) === answersBefore + 1 && (await one("select coalesce(sum(amount), 0)::int from public.gz_xp_events")) === xpBefore,
    "past answers and XP are untouched (only the new test answer was added)");
  return failures;
}
