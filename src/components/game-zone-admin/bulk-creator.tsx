"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { bulkCreate, checkBulk, type BulkResult, type ImportCheck } from "@/app/[locale]/admin/game-zone/actions";
import { LEVELS, LEVEL_LABEL, QTYPES, QTYPE_INFO, normalizeForm, questionTitle, stageRefusal, stageTakes, type QType, type QuestionForm } from "@/lib/game-zone/admin";
import { PASTE_EXAMPLE, PASTE_HELP, batchDuplicates, blankItem, localProblems, parsePastedText, type BulkItem, type BulkSettings, type ParseNote } from "@/lib/game-zone/bulk";
import { CSV_COLUMNS, TEMPLATE_ROWS, checkHeader, parseCsv, rowToPayload, toCsv } from "@/lib/game-zone/csv";
import { BulkCard, type CardProblem } from "./bulk-card";
import type { EditorData, EditorStage } from "./question-editor";
import { Card, ErrorBox, Spinner, btn, input, label, useConfirm, useToast } from "./ui";

const STEPS = ["Settings", "Add content", "Review", "Games & stages", "Import"] as const;
const DRAFT_KEY = "gz-bulk-draft";
const MAX = 500;
const fits = (s: EditorStage, t: QType, area: string) => stageTakes(s, t, area);
const newBatch = () => crypto.randomUUID();

type Saved = { settings: BulkSettings & { game: string }; items: BulkItem[]; step: number; at: number };
type Outcome = BulkResult & { mode: "draft" | "published"; skippedDuplicates: number; invalid: number };

export function BulkCreator({ data, base }: { data: EditorData & { games: { id: string; title: string }[] }; base: string }) {
  const toast = useToast();
  const confirm = useConfirm();
  const firstGame = data.games[0]?.id ?? "";
  const [settings, setSettings] = useState<BulkSettings & { game: string }>({
    qtype: "multiple_choice",
    unit: data.units[0]?.unit ?? 1,
    area: data.areas.find((a) => a.is_active !== false)?.id ?? "vocabulary",
    difficulty: "easy",
    status: "draft",
    relation: "synonym",
    placements: [],
    game: firstGame,
  });
  const [step, setStep] = useState(0);
  const [items, setItems] = useState<BulkItem[]>([]);
  const [parseNotes, setParseNotes] = useState<string[]>([]);
  const [checks, setChecks] = useState<Record<string, { sig: string; c: ImportCheck }>>({});
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [keepDup, setKeepDup] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [recovered, setRecovered] = useState<Saved | null>(null);
  const batch = useRef<string>("");
  const top = useRef<HTMLDivElement>(null);

  const go = (n: number) => {
    setStep(n);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // --- Draft recovery: the work in progress is kept in this browser -------------------
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(DRAFT_KEY);
        if (raw) {
          const d = JSON.parse(raw) as Saved;
          if (d.items?.length) setRecovered(d);
        }
      } catch {
        /* nothing to recover */
      }
    }, 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (recovered) return;
    const t = setTimeout(() => {
      try {
        if (items.length) localStorage.setItem(DRAFT_KEY, JSON.stringify({ settings, items, step, at: Date.now() } satisfies Saved));
        else localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* storage full or blocked: autosave is a convenience only */
      }
    }, 800);
    return () => clearTimeout(t);
  }, [settings, items, step, recovered]);
  useEffect(() => {
    if (!items.length) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [items.length]);

  // --- Checks ------------------------------------------------------------------------
  const sigOf = (f: QuestionForm) => JSON.stringify(f);
  const dupInBatch = useMemo(() => batchDuplicates(items), [items]);

  // The database check (rules and duplicates in the bank), a moment after edits stop.
  const req = useRef(0);
  useEffect(() => {
    if (step < 2 || !items.length) return;
    const stale = items.filter((it) => checks[it.uid]?.sig !== sigOf(it.form));
    if (!stale.length) return;
    const id = ++req.current;
    const t = setTimeout(async () => {
      setChecking(true);
      const sent = items.map((it) => ({ uid: it.uid, sig: sigOf(it.form) }));
      const r = await checkBulk(items.map((it) => it.form));
      if (id !== req.current) return;
      setChecking(false);
      if (!r.ok) return setCheckError(r.error);
      setCheckError(null);
      setChecks(Object.fromEntries(sent.map((s, i) => [s.uid, { sig: s.sig, c: r.data[i] }])));
    }, 900);
    return () => clearTimeout(t);
  }, [items, step, checks]);

  const problemsOf = (it: BulkItem): CardProblem[] => {
    const out: CardProblem[] = localProblems(it.form).map((p) => ({ text: p.text, blocking: p.blocking }));
    for (const n of it.notes) out.push({ text: n.text, blocking: n.field === "type" });
    const chk = checks[it.uid];
    const fresh = chk && chk.sig === sigOf(it.form);
    if (fresh) {
      // The database would repeat what is already listed in its own words: its
      // messages are shown once the problems found here are fixed.
      if (!out.some((p) => p.blocking)) for (const e of chk.c.errors) out.push({ text: e, blocking: true });
    }
    if (dupInBatch.has(it.uid)) out.push({ text: `Duplicate of question ${dupInBatch.get(it.uid)} in this list.`, blocking: false });
    else if (fresh && chk.c.duplicate) out.push({ text: "Duplicate: a question with the same text is already in the bank.", blocking: false });
    return out;
  };
  const isDup = (it: BulkItem) => dupInBatch.has(it.uid) || Boolean(checks[it.uid]?.sig === sigOf(it.form) && checks[it.uid].c.duplicate);
  const isInvalid = (it: BulkItem) => problemsOf(it).some((p) => p.blocking);
  const checkedAll = items.length > 0 && items.every((it) => checks[it.uid]?.sig === sigOf(it.form));

  // --- Editing -----------------------------------------------------------------------
  const add = (more: BulkItem[], notes: string[] = []) => {
    if (items.length + more.length > MAX) {
      toast("error", `At most ${MAX} questions at a time. Split them into smaller batches.`);
      return false;
    }
    setItems((xs) => [...xs, ...more]);
    setParseNotes(notes);
    setOutcome(null);
    return true;
  };
  const update = (uid: string, form: QuestionForm, touched: ParseNote["field"][]) =>
    setItems((xs) => xs.map((x) => (x.uid === uid ? { ...x, form, notes: x.notes.filter((n) => !touched.includes(n.field)) } : x)));
  const move = (i: number, dir: -1 | 1) =>
    setItems((xs) => {
      const n = [...xs];
      const j = i + dir;
      if (j < 0 || j >= n.length) return xs;
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });
  const remove = async (it: BulkItem) => {
    const has = Boolean(it.form.prompt.trim() || it.form.clue.trim() || it.form.tokens.some((x) => x.trim()));
    if (has && !(await confirm({ title: "Remove this question from the list?", body: <>“{questionTitle({ qtype: it.form.qtype, prompt: it.form.prompt, payload: { clue: it.form.clue, tokens: it.form.tokens } }).slice(0, 100)}” is not saved yet; it will be lost.</>, confirm: "Remove", danger: true })))
      return;
    setItems((xs) => xs.filter((x) => x.uid !== it.uid));
  };
  const clearAll = async () => {
    if (!(await confirm({ title: `Remove all ${items.length} questions from the list?`, body: "Questions that are not saved yet will be lost. Saved questions stay in the Question Bank.", confirm: "Remove all", danger: true }))) return;
    setItems([]);
    setChecks({});
    setParseNotes([]);
    go(1);
  };
  const applySettingsToAll = async () => {
    if (!(await confirm({ title: `Apply these settings to all ${items.length} questions?`, body: "Unit, skill, difficulty and stages of every question in the list are replaced. Question types and texts are kept.", confirm: "Apply" }))) return;
    setItems((xs) =>
      xs.map((x) => ({
        ...x,
        form: {
          ...x.form,
          unit: settings.unit,
          area: settings.area,
          difficulty: settings.difficulty,
          placements: settings.placements.filter((p) => {
            const st = data.stages.find((s) => s.game_id === p.game && s.stage === p.stage);
            return st && fits(st, x.form.qtype, settings.area);
          }),
        },
      })),
    );
    toast("ok", "Settings applied to every question.");
  };

  // --- Saving ------------------------------------------------------------------------
  const toImport = items.filter((it) => !isInvalid(it) && (keepDup || !isDup(it)));
  const noExplanation = toImport.filter((it) => !it.form.explanation.trim());
  const save = async (mode: "draft" | "published") => {
    if (!toImport.length || saving) return;
    if (mode === "published") {
      const ok = await confirm({
        title: `Publish ${toImport.length - noExplanation.length} question${toImport.length - noExplanation.length === 1 ? "" : "s"}?`,
        body: (
          <>
            Published questions appear in the games for students straight away.
            {noExplanation.length > 0 && (
              <span className="mt-2 block">
                {noExplanation.length} question{noExplanation.length === 1 ? " has" : "s have"} no explanation yet, so {noExplanation.length === 1 ? "it is" : "they are"} saved as{" "}
                {noExplanation.length === 1 ? "a draft" : "drafts"}.
              </span>
            )}
          </>
        ),
        confirm: "Publish",
      });
      if (!ok) return;
    }
    if (!batch.current) batch.current = newBatch();
    setSaving(true);
    setSaveError(null);
    const r = await bulkCreate(
      toImport.map((it) => it.form),
      toImport.map((it) => Boolean(it.form.explanation.trim())),
      mode,
      batch.current,
      keepDup,
    );
    setSaving(false);
    if (!r.ok) {
      setSaveError(r.error);
      toast("error", "Nothing was saved. See the message.");
      return;
    }
    batch.current = "";
    const saved = new Set(toImport.map((it) => it.uid));
    const left = items.filter((it) => !saved.has(it.uid));
    setOutcome({ ...r.data, mode, skippedDuplicates: left.filter((it) => !isInvalid(it) && isDup(it)).length, invalid: left.filter(isInvalid).length });
    setItems(left);
    toast("ok", `${r.data.created + r.data.updated} question${r.data.created + r.data.updated === 1 ? "" : "s"} saved.`);
  };

  const stagesOfGame = data.stages.filter((s) => !settings.game || s.game_id === settings.game);
  const unitTitle = data.units.find((u) => u.unit === settings.unit)?.title ?? "";
  const areaTitle = data.areas.find((a) => a.id === settings.area)?.title ?? settings.area;
  const visible = onlyProblems ? items.filter((it) => problemsOf(it).length) : items;
  const counts = {
    total: items.length,
    invalid: items.filter(isInvalid).length,
    dup: items.filter((it) => !isInvalid(it) && isDup(it)).length,
    noExpl: items.filter((it) => !it.form.explanation.trim()).length,
  };

  return (
    <div ref={top} className="grid gap-5 scroll-mt-4">
      {recovered && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gold-300 bg-gold-100 px-4 py-3 text-sm text-navy-900">
          <span className="flex-1">
            ↺ You have {recovered.items.length} unsaved question{recovered.items.length === 1 ? "" : "s"} from{" "}
            {new Date(recovered.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.
          </span>
          <button
            type="button"
            className={btn.primary}
            onClick={() => {
              setSettings(recovered.settings);
              setItems(recovered.items.map((it) => ({ ...it, form: normalizeForm(it.form) })));
              setRecovered(null);
              go(Math.max(2, recovered.step));
            }}
          >
            Continue where I stopped
          </button>
          <button
            type="button"
            className={btn.ghost}
            onClick={() => {
              localStorage.removeItem(DRAFT_KEY);
              setRecovered(null);
            }}
          >
            Discard them
          </button>
        </div>
      )}

      <ol className="grid grid-cols-5 gap-1 text-center text-xs sm:text-sm" aria-label="Steps">
        {STEPS.map((s, i) => {
          const can = i <= 1 || items.length > 0;
          return (
            <li key={s}>
              <button
                type="button"
                disabled={!can}
                aria-current={step === i ? "step" : undefined}
                onClick={() => go(i)}
                className={`grid w-full gap-1 rounded-xl px-1 py-2 font-semibold transition disabled:opacity-40 ${
                  step === i ? "bg-navy-900 text-white" : i < step ? "bg-teal-50 text-teal-800" : "bg-white text-navy-900 ring-1 ring-navy-100"
                }`}
              >
                <span className="font-display text-base">{i < step ? "✓" : i + 1}</span>
                <span className="hidden sm:block">{s}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <h2 className="font-display text-xl font-semibold text-navy-900 sm:hidden">
        Step {step + 1} · {STEPS[step]}
      </h2>

      {step === 0 && (
        <Card className="grid gap-5">
          <p className="text-sm text-muted">These settings are given to every question you add. You can still change any question on its own in the review.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="bk-unit">
                Curriculum unit
              </label>
              <select id="bk-unit" className={input} value={settings.unit} onChange={(e) => setSettings((s) => ({ ...s, unit: Number(e.target.value) }))}>
                {data.units.map((u) => (
                  <option key={u.unit} value={u.unit}>
                    Unit {u.unit} · {u.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="bk-area">
                Skill
              </label>
              <select
                  id="bk-area"
                  className={input}
                  value={settings.area}
                  onChange={(e) => {
                    const area = e.target.value;
                    setSettings((s) => ({
                      ...s,
                      area,
                      placements: s.placements.filter((p) => {
                        const st = data.stages.find((x) => x.game_id === p.game && x.stage === p.stage);
                        return st && fits(st, s.qtype, area);
                      }),
                    }));
                  }}
                >
                {data.areas
                  .filter((a) => a.is_active !== false)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.title}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div>
            <p className={label}>Question type</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {QTYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={settings.qtype === t}
                  onClick={() =>
                    setSettings((s) => ({
                      ...s,
                      qtype: t,
                      placements: s.placements.filter((p) => {
                        const st = data.stages.find((x) => x.game_id === p.game && x.stage === p.stage);
                        return st && fits(st, t, s.area);
                      }),
                    }))
                  }
                  className={`rounded-xl border-2 px-2.5 py-2.5 text-left text-xs font-semibold transition ${
                    settings.qtype === t ? "border-[#2f5bea] bg-[#eef2ff] text-[#1c3aa6]" : "border-navy-100 text-navy-900 hover:border-[#2f5bea]/50"
                  }`}
                >
                  <span aria-hidden className="block text-base">
                    {QTYPE_INFO[t].icon}
                  </span>
                  {QTYPE_INFO[t].label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-muted">{QTYPE_INFO[settings.qtype].help} A question can say “TYPE: …” to use another type.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="bk-level">
                Difficulty
              </label>
              <select id="bk-level" className={input} value={settings.difficulty} onChange={(e) => setSettings((s) => ({ ...s, difficulty: e.target.value as BulkSettings["difficulty"] }))}>
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {LEVEL_LABEL[l]}
                  </option>
                ))}
              </select>
            </div>
            {settings.qtype === "synonym_antonym" ? (
              <div>
                <label className={label} htmlFor="bk-rel">
                  When a question does not say
                </label>
                <select id="bk-rel" className={input} value={settings.relation} onChange={(e) => setSettings((s) => ({ ...s, relation: e.target.value as BulkSettings["relation"] }))}>
                  <option value="synonym">it is a synonym</option>
                  <option value="antonym">it is an antonym</option>
                </select>
              </div>
            ) : (
              <fieldset>
                <legend className={label}>When I import, I will usually</legend>
                <div className="flex flex-wrap gap-2">
                  {(["draft", "published"] as const).map((st) => (
                    <label key={st} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${settings.status === st ? "border-[#2f5bea] bg-[#eef2ff]" : "border-navy-100"}`}>
                      <input type="radio" name="bk-status" className="accent-[#2f5bea]" checked={settings.status === st} onChange={() => setSettings((s) => ({ ...s, status: st }))} />
                      {st === "draft" ? "Save as drafts" : "Publish"}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
          </div>
          <div>
            <label className={label} htmlFor="bk-game">
              Game
            </label>
            <select id="bk-game" className={`${input} sm:max-w-sm`} value={settings.game} onChange={(e) => setSettings((s) => ({ ...s, game: e.target.value }))}>
              {data.games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
              <option value="">All games</option>
            </select>
            <p className="mt-3 mb-1.5 text-sm font-semibold text-navy-900">Stages</p>
            <StagePicker
              stages={stagesOfGame}
              qtype={settings.qtype}
              area={settings.area}
              areaTitle={(id) => data.areas.find((a) => a.id === id)?.title}
              value={settings.placements}
              onChange={(placements) => setSettings((s) => ({ ...s, placements }))}
            />
            <p className="mt-1.5 text-xs text-muted">Optional. Questions without a stage stay in the bank until you place them.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn.yellow} onClick={() => go(1)}>
              Next: add content →
            </button>
            {items.length > 0 && (
              <button type="button" className={btn.secondary} onClick={applySettingsToAll}>
                Apply these settings to the {items.length} questions in the list
              </button>
            )}
          </div>
        </Card>
      )}

      {step === 1 && <AddContent settings={settings} onAdd={add} onDone={() => go(2)} count={items.length} unitTitle={unitTitle} />}

      {step >= 2 && step <= 4 && items.length === 0 && !outcome && (
        <Card>
          <p className="text-sm text-muted">No questions in the list yet.</p>
          <button type="button" className={`${btn.primary} mt-3`} onClick={() => go(1)}>
            ← Add content
          </button>
        </Card>
      )}

      {parseNotes.length > 0 && step === 2 && (
        <div className="rounded-xl border border-gold-300 bg-gold-100 px-4 py-2.5 text-sm text-navy-900">
          {parseNotes.map((n) => (
            <p key={n}>⚠ {n}</p>
          ))}
        </div>
      )}

      {step === 2 && items.length > 0 && (
        <>
          <Card className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <Count n={counts.total} label={counts.total === 1 ? "question" : "questions"} />
            <Count n={counts.total - counts.invalid} label="valid" tone="text-teal-800" />
            <Count n={counts.invalid} label={counts.invalid === 1 ? "needs fixing" : "need fixing"} tone="text-crimson-700" />
            <Count n={counts.dup} label={counts.dup === 1 ? "duplicate" : "duplicates"} tone="text-amber-800" />
            <Count n={counts.noExpl} label="without explanation" tone="text-amber-800" />
            {checking && (
              <span className="flex items-center gap-1.5 text-muted">
                <Spinner /> checking
              </span>
            )}
            <span className="flex-1" />
            <label className="flex items-center gap-2">
              <input type="checkbox" className="accent-[#2f5bea]" checked={onlyProblems} onChange={(e) => setOnlyProblems(e.target.checked)} />
              Show only questions to check
            </label>
          </Card>
          {checkError && <ErrorBox>{checkError}</ErrorBox>}
          <div className="grid gap-4">
            {visible.map((it) => {
              const i = items.indexOf(it);
              return (
                <BulkCard
                  key={it.uid}
                  item={it}
                  index={i}
                  count={items.length}
                  problems={problemsOf(it)}
                  onChange={(form, touched) => update(it.uid, form, touched)}
                  onRemove={() => remove(it)}
                  onMove={(d) => move(i, d)}
                  onDismissNotes={() => setItems((xs) => xs.map((x) => (x.uid === it.uid ? { ...x, notes: [] } : x)))}
                />
              );
            })}
            {onlyProblems && visible.length === 0 && <p className="text-sm text-teal-800">✓ Nothing to check.</p>}
          </div>
          <StepNav
            back={() => go(1)}
            backText="← Add more"
            next={() => go(3)}
            nextText="Next: games & stages →"
            extra={
              <button type="button" className={`${btn.ghost} text-crimson-700`} onClick={clearAll}>
                Remove all
              </button>
            }
          />
        </>
      )}

      {step === 3 && items.length > 0 && <AssignStages items={items} stages={data.stages} games={data.games} onChange={(uid, placements) => setItems((xs) => xs.map((x) => (x.uid === uid ? { ...x, form: { ...x.form, placements } } : x)))} onBack={() => go(2)} onNext={() => go(4)} />}

      {step === 4 && (
        <>
          {outcome && <OutcomeCard outcome={outcome} base={base} unit={settings.unit} left={items.length} onFix={() => go(2)} />}
          {items.length > 0 && (
            <Card className="grid gap-4">
              <h3 className="font-display text-lg font-semibold text-navy-900">Ready to import</h3>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
                <Stat k="Questions detected" v={counts.total} />
                <Stat k="Valid" v={counts.total - counts.invalid} />
                <Stat k="Invalid (need fixing)" v={counts.invalid} warn={counts.invalid > 0} />
                <Stat k="Duplicates" v={counts.dup} warn={counts.dup > 0} />
                <Stat k="Will be imported" v={toImport.length} strong />
                <Stat k="Without explanation" v={noExplanation.length} warn={noExplanation.length > 0} />
              </dl>
              <div className="grid gap-1 text-sm text-navy-900">
                <p>
                  <b>Unit:</b> {settings.unit} · {unitTitle}
                </p>
                <p>
                  <b>Skill:</b> {areaTitle}
                </p>
                <p>
                  <b>Games &amp; stages:</b> <PlacementSummary items={toImport} stages={data.stages} />
                </p>
              </div>
              {!checkedAll && (
                <p className="flex items-center gap-2 text-sm text-muted">
                  <Spinner /> Checking the questions against the bank…
                </p>
              )}
              {counts.invalid > 0 && <p className="text-sm text-crimson-700">✕ {counts.invalid} question{counts.invalid === 1 ? " needs" : "s need"} fixing: {counts.invalid === 1 ? "it stays" : "they stay"} in the list and {counts.invalid === 1 ? "is" : "are"} not imported.</p>}
              {counts.dup > 0 && (
                <label className="flex items-start gap-2 text-sm">
                  <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={keepDup} onChange={(e) => setKeepDup(e.target.checked)} />
                  <span>
                    Import the {counts.dup} duplicate{counts.dup === 1 ? "" : "s"} too. <span className="text-muted">Off: duplicates are skipped and stay in the list.</span>
                  </span>
                </label>
              )}
              {saveError && <ErrorBox>{saveError}</ErrorBox>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className={settings.status === "published" ? btn.secondary : btn.primary} disabled={saving || !toImport.length || !checkedAll} onClick={() => save("draft")}>
                  {saving ? <Spinner /> : null} Save {toImport.length} as draft{toImport.length === 1 ? "" : "s"}
                </button>
                <button type="button" className={btn.yellow} disabled={saving || !toImport.length || !checkedAll || toImport.length === noExplanation.length} onClick={() => save("published")}>
                  {saving ? <Spinner /> : "✓"} Publish {toImport.length - noExplanation.length}
                  {noExplanation.length > 0 ? ` (+${noExplanation.length} as drafts)` : ""}
                </button>
                <button type="button" className={btn.ghost} onClick={() => go(3)}>
                  ← Back
                </button>
              </div>
              <p className="text-xs text-muted">Everything is saved in one go: if anything goes wrong, nothing is saved, and clicking twice never imports twice.</p>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

// --- Step 2: add content ---------------------------------------------------------------

function AddContent({
  settings,
  onAdd,
  onDone,
  count,
  unitTitle,
}: {
  settings: BulkSettings;
  onAdd: (items: BulkItem[], notes?: string[]) => boolean;
  onDone: () => void;
  count: number;
  unitTitle: string;
}) {
  const toast = useToast();
  const [tab, setTab] = useState<"paste" | "csv" | "cards">("paste");
  const [text, setText] = useState("");
  const [cards, setCards] = useState(5);
  const help = PASTE_HELP[settings.qtype];

  const readText = () => {
    const r = parsePastedText(text, settings);
    if (!r.items.length) return toast("error", r.notes[0] ?? "No question found.");
    if (onAdd(r.items, r.notes)) {
      toast("ok", `${r.items.length} question${r.items.length === 1 ? "" : "s"} read. Check them below.`);
      setText("");
      onDone();
    }
  };

  const readCsv = async (file: File) => {
    const raw = await file.text();
    const { header, rows } = parseCsv(raw);
    const h = header.map((x) => x.trim().toLowerCase());
    // Shared settings fill the columns the file leaves out or leaves empty.
    const head = checkHeader([...new Set([...h, "type", "unit"])]);
    if (head.errors.length) return toast("error", head.errors[0]);
    const items: BulkItem[] = rows.map((cells, i) => {
      const row = Object.fromEntries(h.map((k, j) => [k, cells[j] ?? ""])) as Record<string, string>;
      row.type ||= settings.qtype;
      row.unit ||= String(settings.unit);
      row.difficulty ||= settings.difficulty;
      row.area ||= settings.area;
      row.status = "draft";
      const p = rowToPayload(row, i + 2);
      const form = normalizeForm({
        ...(p.payload ?? { qtype: QTYPES.includes(row.type as QType) ? (row.type as QType) : settings.qtype, unit: settings.unit, prompt: p.summary.text }),
        qtype: ((p.payload?.qtype as QType) ?? (QTYPES.includes(row.type as QType) ? row.type : settings.qtype)) as QType,
        id: null,
      } as QuestionForm);
      if (!p.payload?.placements) form.placements = settings.placements.filter(() => true);
      if (!form.area) form.area = settings.area;
      return {
        uid: crypto.randomUUID(),
        form,
        notes: [...p.errors.map((e) => ({ field: "other" as const, text: e })), ...p.warnings.filter((w) => w !== "No explanation.").map((w) => ({ field: "other" as const, text: w }))],
        origin: `CSV line ${i + 2}`,
      };
    });
    if (!items.length) return toast("error", "The file has no rows under the header.");
    const notes = head.warnings;
    if (onAdd(items, notes)) {
      toast("ok", `${items.length} row${items.length === 1 ? "" : "s"} read from ${file.name}. Check them below.`);
      onDone();
    }
  };

  return (
    <Card className="grid gap-4">
      <p className="text-sm text-muted">
        Adding to <b className="text-navy-900">Unit {settings.unit} · {unitTitle}</b>, as <b className="text-navy-900">{QTYPE_INFO[settings.qtype].label}</b>, {LEVEL_LABEL[settings.difficulty].toLowerCase()}.
        {count > 0 && <> The list already has {count} question{count === 1 ? "" : "s"}; new ones are added after them.</>}
      </p>
      <div role="tablist" aria-label="How to add questions" className="flex flex-wrap gap-2">
        {(
          [
            ["paste", "A · Paste text"],
            ["csv", "B · CSV file"],
            ["cards", "C · Fill in cards"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === k ? "bg-navy-900 text-white" : "bg-navy-50 text-navy-900 hover:bg-navy-100"}`}>
            {l}
          </button>
        ))}
      </div>

      {tab === "paste" && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="grid content-start gap-2">
            <label className={label} htmlFor="bk-text">
              Paste your questions
            </label>
            <textarea id="bk-text" className={`${input} min-h-80 font-mono text-[13px] leading-relaxed`} value={text} onChange={(e) => setText(e.target.value)} dir="ltr" spellCheck={false} placeholder={PASTE_EXAMPLE} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btn.yellow} disabled={!text.trim()} onClick={readText}>
                Read the questions →
              </button>
              <button type="button" className={btn.ghost} onClick={() => setText((t) => (t.trim() ? `${t.trim()}\n\n${help.example}` : help.example))}>
                Insert an example
              </button>
            </div>
          </div>
          <aside className="grid content-start gap-3 rounded-xl bg-navy-50/70 p-4 text-sm text-navy-900">
            <h3 className="font-semibold">How to write them</h3>
            <p className="text-muted">Start every question with “QUESTION 1:” (or “1.”). Then, for {QTYPE_INFO[settings.qtype].label}:</p>
            <ul className="grid gap-1">
              {help.lines.map((l) => (
                <li key={l} className="font-mono text-xs">
                  {l}
                </li>
              ))}
            </ul>
            <p className="text-muted">For every type you can add:</p>
            <ul className="grid gap-1 font-mono text-xs">
              <li>EXPLANATION: why the answer is right</li>
              <li>EXAMPLE: an example sentence</li>
              <li>DIFFICULTY: easy, medium or hard</li>
              <li>TYPE: another type for this question</li>
            </ul>
            <p className="text-muted">Nothing is guessed: if an answer is missing or unclear, the question is marked for you to fix.</p>
            <details>
              <summary className="cursor-pointer font-semibold text-[#2449c4]">Example</summary>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-white p-2 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">{help.example}</pre>
            </details>
          </aside>
        </div>
      )}

      {tab === "csv" && (
        <div className="grid gap-3">
          <p className="text-sm text-muted">
            One question per row, same columns as Import / Export ({CSV_COLUMNS.slice(1, 10).join(", ")}…). Empty unit, type, difficulty or skill cells take the settings of step 1. Rows with mistakes are kept and marked so you can fix them.
          </p>
          <div className="flex flex-wrap gap-2">
            <label className={`${btn.yellow} cursor-pointer`}>
              Choose a CSV file
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void readCsv(f);
                }}
              />
            </label>
            <button
              type="button"
              className={btn.secondary}
              onClick={() => {
                const a = document.createElement("a");
                a.href = URL.createObjectURL(new Blob([toCsv(TEMPLATE_ROWS)], { type: "text/csv;charset=utf-8" }));
                a.download = "game-zone-template.csv";
                a.click();
                URL.revokeObjectURL(a.href);
              }}
            >
              Download the template
            </button>
          </div>
        </div>
      )}

      {tab === "cards" && (
        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label className={label} htmlFor="bk-cards">
              Empty question cards to add
            </label>
            <select id="bk-cards" className={`${input} w-32`} value={cards} onChange={(e) => setCards(Number(e.target.value))}>
              {[1, 3, 5, 10, 20].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className={btn.yellow}
            onClick={() => {
              if (onAdd(Array.from({ length: cards }, (_, i) => blankItem(settings, count + i + 1)))) onDone();
            }}
          >
            Add {cards} card{cards === 1 ? "" : "s"} →
          </button>
        </div>
      )}
    </Card>
  );
}

// --- Step 4: games and stages -----------------------------------------------------------

function StagePicker({
  stages,
  qtype,
  area,
  areaTitle,
  value,
  onChange,
}: {
  stages: EditorStage[];
  qtype: QType;
  area: string;
  areaTitle: (id: string) => string | undefined;
  value: { game: string; stage: number }[];
  onChange: (v: { game: string; stage: number }[]) => void;
}) {
  if (!stages.length) return <p className="text-sm text-muted">This game has no stages yet.</p>;
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {stages.map((s) => {
        const on = value.some((p) => p.game === s.game_id && p.stage === s.stage);
        const ok = fits(s, qtype, area);
        return (
          <label
            key={`${s.game_id}-${s.stage}`}
            className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition ${!ok ? "cursor-not-allowed border-dashed border-navy-100 bg-navy-50/50" : on ? "cursor-pointer border-[#2f5bea] bg-[#eef2ff]" : "cursor-pointer border-navy-100 hover:border-[#2f5bea]/50"}`}
          >
            <input
              type="checkbox"
              className="mt-0.5 accent-[#2f5bea]"
              checked={on}
              disabled={!ok && !on}
              onChange={() => onChange(on ? value.filter((p) => !(p.game === s.game_id && p.stage === s.stage)) : [...value, { game: s.game_id, stage: s.stage }])}
            />
            <span>
              <span className={`block font-semibold ${ok ? "text-navy-900" : "text-muted"}`}>
                Stage {s.stage} · {s.title}
              </span>
              <span className="text-xs text-muted">
                {s.game_title}
                {!s.is_active && " · stage off"}
              </span>
              {!ok && <span className="mt-0.5 block text-xs text-muted">{stageRefusal(s, qtype, area, s.only_area ? areaTitle(s.only_area) : undefined)}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function AssignStages({
  items,
  stages,
  games,
  onChange,
  onBack,
  onNext,
}: {
  items: BulkItem[];
  stages: EditorStage[];
  games: { id: string; title: string }[];
  onChange: (uid: string, placements: { game: string; stage: number }[]) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [game, setGame] = useState(games[0]?.id ?? "");
  const cols = stages.filter((s) => s.game_id === game);
  const has = (it: BulkItem, s: EditorStage) => it.form.placements.some((p) => p.game === s.game_id && p.stage === s.stage);
  const toggle = (it: BulkItem, s: EditorStage) =>
    onChange(it.uid, has(it, s) ? it.form.placements.filter((p) => !(p.game === s.game_id && p.stage === s.stage)) : [...it.form.placements, { game: s.game_id, stage: s.stage }]);
  const column = (s: EditorStage, on: boolean) => {
    for (const it of items) if (fits(s, it.form.qtype, it.form.area) && has(it, s) !== on) toggle(it, s);
  };
  const none = items.filter((it) => !it.form.placements.length).length;

  return (
    <>
      <Card className="grid gap-3">
        <p className="text-sm text-muted">Tick where each question can appear. A question can go in several stages and games. Greyed boxes: that stage cannot take this type of question.</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm font-semibold text-navy-900" htmlFor="bk-agame">
            Game
          </label>
          <select id="bk-agame" className={`${input} w-auto`} value={game} onChange={(e) => setGame(e.target.value)}>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
          {none > 0 && <span className="text-sm text-amber-800">⚠ {none} question{none === 1 ? " is" : "s are"} in no stage: {none === 1 ? "it stays" : "they stay"} in the bank only.</span>}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-navy-100 text-left align-bottom">
                <th className="py-2 pr-3 font-semibold text-navy-900">Question</th>
                {cols.map((s) => {
                  const able = items.filter((it) => fits(s, it.form.qtype, it.form.area));
                  const all = able.length > 0 && able.every((it) => has(it, s));
                  return (
                    <th key={s.stage} className="w-24 px-1 py-2 text-center font-semibold text-navy-900">
                      <span className="block text-xs">Stage {s.stage}</span>
                      <span className="block text-[11px] font-normal text-muted">{s.title}</span>
                      <button type="button" className="mt-1 text-[11px] font-semibold text-[#2449c4] underline disabled:no-underline disabled:opacity-40" disabled={!able.length} onClick={() => column(s, !all)}>
                        {all ? "none" : "all"}
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {items.map((it, i) => (
                <tr key={it.uid} className="border-b border-navy-50">
                  <td className="max-w-0 py-2 pr-3">
                    <span className="block truncate text-navy-900">
                      {i + 1}. {questionTitle({ qtype: it.form.qtype, prompt: it.form.prompt, payload: { clue: it.form.clue, tokens: it.form.tokens } }) || <em className="text-muted">(no text)</em>}
                    </span>
                    <span className="text-xs text-muted">{QTYPE_INFO[it.form.qtype].label}</span>
                  </td>
                  {cols.map((s) => {
                    const ok = fits(s, it.form.qtype, it.form.area);
                    return (
                      <td key={s.stage} className="text-center">
                        <input
                          type="checkbox"
                          className="size-4 accent-[#2f5bea] disabled:opacity-30"
                          aria-label={`Question ${i + 1} in stage ${s.stage}`}
                          checked={has(it, s)}
                          disabled={!ok && !has(it, s)}
                          title={ok ? undefined : (stageRefusal(s, it.form.qtype, it.form.area) ?? undefined)}
                          onChange={() => toggle(it, s)}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <StepNav back={onBack} backText="← Review" next={onNext} nextText="Next: import →" />
    </>
  );
}

function PlacementSummary({ items, stages }: { items: BulkItem[]; stages: EditorStage[] }) {
  const n = new Map<string, number>();
  for (const it of items) for (const p of it.form.placements) n.set(`${p.game}:${p.stage}`, (n.get(`${p.game}:${p.stage}`) ?? 0) + 1);
  if (!n.size) return <span className="text-muted">none (bank only)</span>;
  return (
    <>
      {[...n.entries()]
        .map(([k, c]) => {
          const [g, st] = k.split(":");
          const s = stages.find((x) => x.game_id === g && x.stage === Number(st));
          return `${s?.game_title ?? g} · Stage ${st}${s ? ` ${s.title}` : ""} (${c})`;
        })
        .join(", ")}
    </>
  );
}

// --- Step 5: result ------------------------------------------------------------------

function OutcomeCard({ outcome, base, unit, left, onFix }: { outcome: Outcome; base: string; unit: number; left: number; onFix: () => void }) {
  const total = outcome.created + outcome.updated;
  return (
    <Card className="grid gap-3 border-teal-200">
      <h3 className="font-display text-lg font-semibold text-teal-800">✓ Successfully imported: {total} question{total === 1 ? "" : "s"}</h3>
      <ul className="grid gap-1 text-sm text-navy-900">
        <li>Published: {outcome.published}</li>
        <li>Saved as drafts: {outcome.drafts}</li>
        <li>Skipped duplicates: {outcome.skippedDuplicates}</li>
        <li>Validation errors: {outcome.invalid}</li>
      </ul>
      <div className="flex flex-wrap gap-2">
        <Link className={btn.primary} href={`${base}/questions?unit=${unit}&status=all&sort=updated`}>
          Review them in the Question Bank
        </Link>
        {left > 0 && (
          <button type="button" className={btn.secondary} onClick={onFix}>
            Fix the {left} question{left === 1 ? "" : "s"} left
          </button>
        )}
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold text-[#2449c4]">Open each question</summary>
        <ul className="mt-2 grid gap-1 sm:grid-cols-2">
          {outcome.ids.map((id) => (
            <li key={id}>
              <Link className="font-mono text-xs text-[#2449c4] underline" href={`${base}/questions/${id}`} target="_blank">
                {id}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}

// --- Small pieces ------------------------------------------------------------------

function StepNav({ back, backText, next, nextText, extra }: { back: () => void; backText: string; next: () => void; nextText: string; extra?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className={btn.ghost} onClick={back}>
        {backText}
      </button>
      {extra}
      <span className="flex-1" />
      <button type="button" className={btn.yellow} onClick={next}>
        {nextText}
      </button>
    </div>
  );
}

function Count({ n, label: l, tone = "text-navy-900" }: { n: number; label: string; tone?: string }) {
  return (
    <span className={tone}>
      <b className="font-display text-lg">{n}</b> {l}
    </span>
  );
}

function Stat({ k, v, warn = false, strong = false }: { k: string; v: number; warn?: boolean; strong?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-muted">{k}</dt>
      <dd className={`font-display text-xl font-semibold ${strong ? "text-navy-900" : warn ? "text-amber-800" : "text-navy-900"}`}>{v}</dd>
    </div>
  );
}

