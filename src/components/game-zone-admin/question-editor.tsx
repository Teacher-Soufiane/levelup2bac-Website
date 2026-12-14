"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { checkQuestion, deleteQuestion, duplicateQuestion, saveQuestion, type BuildResult } from "@/app/[locale]/admin/game-zone/actions";
import { LEVELS, LEVEL_LABEL, QTYPES, QTYPE_INFO, normalizeForm, stageRefusal, stageTakes, type QStatus, type QType, type QuestionForm } from "@/lib/game-zone/admin";
import { MediaFields } from "./media-fields";
import { QuestionPreview } from "./preview";
import { Card, ErrorBox, Pill, Spinner, StatusPill, btn, input, label, useConfirm, useToast } from "./ui";

export type EditorStage = {
  game_id: string;
  game_title: string;
  stage: number;
  title: string;
  mode: "board" | "single" | "dialogue";
  is_active: boolean;
  /** The only skill this game takes (null: any). */
  only_area?: string | null;
};
export type EditorData = {
  units: { unit: number; title: string }[];
  areas: { id: string; title: string; is_active?: boolean }[];
  stages: EditorStage[];
};

const isMatchType = (t: QType) => t === "matching" || t === "synonym_antonym";
const canChoose = (t: QType) => t === "fill_blank" || t === "word_formation";

function ListField({
  values,
  onChange,
  placeholder,
  min = 1,
  max = 12,
  addLabel,
  ordered,
  correct,
  onCorrect,
  name,
}: {
  values: string[];
  onChange: (v: string[]) => void;
  placeholder: (i: number) => string;
  min?: number;
  max?: number;
  addLabel: string;
  ordered?: boolean;
  correct?: number | null;
  onCorrect?: (i: number) => void;
  name: string;
}) {
  const set = (i: number, v: string) => onChange(values.map((x, k) => (k === i ? v : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= values.length) return;
    const next = [...values];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="grid gap-2">
      {values.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          {onCorrect ? (
            <label
              className={`flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 text-xs font-bold transition ${
                correct === i ? "border-teal-600 bg-teal-50 text-teal-800" : "border-navy-100 text-muted hover:border-teal-600"
              }`}
              title="Mark as the correct answer"
            >
              <input type="radio" name={name} className="sr-only" checked={correct === i} onChange={() => onCorrect(i)} />
              {correct === i ? "✓" : String.fromCharCode(65 + i)}
            </label>
          ) : ordered ? (
            <span className="w-6 shrink-0 text-center text-xs font-bold text-muted">{i + 1}</span>
          ) : null}
          <input className={input} value={v} placeholder={placeholder(i)} onChange={(e) => set(i, e.target.value)} maxLength={300} dir="ltr" />
          {ordered && (
            <span className="flex shrink-0">
              <button type="button" className={btn.ghost} aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button type="button" className={btn.ghost} aria-label="Move down" disabled={i === values.length - 1} onClick={() => move(i, 1)}>
                ↓
              </button>
            </span>
          )}
          <button
            type="button"
            className={`${btn.ghost} shrink-0 text-muted`}
            aria-label="Remove"
            disabled={values.length <= min}
            onClick={() => {
              onChange(values.filter((_, k) => k !== i));
              if (onCorrect && correct !== null && correct !== undefined) {
                if (correct === i) onCorrect(-1);
                else if (correct > i) onCorrect(correct - 1);
              }
            }}
          >
            ✕
          </button>
        </div>
      ))}
      {values.length < max && (
        <button type="button" className={`${btn.ghost} justify-self-start text-[#2449c4]`} onClick={() => onChange([...values, ""])}>
          + {addLabel}
        </button>
      )}
    </div>
  );
}

function Segmented<T extends string>({ value, options, onChange, ariaLabel }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; ariaLabel: string }) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex flex-wrap rounded-xl bg-navy-50 p-1">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${value === o.v ? "bg-white text-navy-900 shadow-sm" : "text-muted hover:text-navy-900"}`}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}

export function QuestionEditor({ initial, data, base }: { initial: QuestionForm; data: EditorData; base: string }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [f, setF] = useState<QuestionForm>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [answerMode, setAnswerMode] = useState<"type" | "choose">(
    canChoose(initial.qtype) && initial.options.some((o) => o.trim()) ? "choose" : "type",
  );
  const [check, setCheck] = useState<BuildResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [saving, startSave] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isNew = !initial.id;
  const info = QTYPE_INFO[f.qtype];
  const dirty = JSON.stringify(f) !== saved;
  const locked = (initial.answered ?? 0) > 0;

  /** What is sent: in "type the answer" mode, options are left out. */
  const outgoing = useMemo<QuestionForm>(
    () => (canChoose(f.qtype) && answerMode === "type" ? { ...f, options: [], correct: null } : f),
    [f, answerMode],
  );

  const up = <K extends keyof QuestionForm>(k: K, v: QuestionForm[K]) => setF((x) => ({ ...x, [k]: v }));

  // Live check against the database rules, a moment after typing stops.
  const reqId = useRef(0);
  useEffect(() => {
    const id = ++reqId.current;
    const t = setTimeout(async () => {
      setChecking(true);
      const r = await checkQuestion(outgoing);
      if (id !== reqId.current) return;
      setChecking(false);
      if (r.ok) setCheck(r.data);
    }, 600);
    return () => clearTimeout(t);
  }, [outgoing]);

  // Draft recovery: unsaved changes are kept in this browser and offered back next time.
  const draftKey = `gz-question-draft:${initial.id ?? "new"}`;
  const [recovered, setRecovered] = useState<{ form: QuestionForm; at: number } | null>(null);
  useEffect(() => {
    // Read after the first paint: the browser's storage does not exist on the server.
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(draftKey);
        if (!raw) return;
        const d = JSON.parse(raw) as { form: QuestionForm; at: number; base?: string };
        // Offer it only if it was made from the version that is saved now.
        if (d.base === (initial.updated_at ?? "") && JSON.stringify(d.form) !== JSON.stringify(initial)) setRecovered(d);
        else localStorage.removeItem(draftKey);
      } catch {
        /* storage unavailable: nothing to recover */
      }
    }, 0);
    return () => clearTimeout(t);
  }, [draftKey, initial]);
  useEffect(() => {
    if (!dirty || recovered) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify({ form: f, at: Date.now(), base: initial.updated_at ?? "" }));
      } catch {
        /* storage full or blocked: autosave is a convenience only */
      }
    }, 800);
    return () => clearTimeout(t);
  }, [f, dirty, recovered, draftKey, initial.updated_at]);
  const forgetDraft = () => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      /* ignore */
    }
  };

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const save = (status: QStatus) => {
    setError(null);
    const next = { ...outgoing, status };
    startSave(async () => {
      const r = await saveQuestion(next);
      if (!r.ok) {
        setError(r.error);
        toast("error", "Not saved. See the message above the buttons.");
        return;
      }
      forgetDraft();
      const after = { ...f, status, id: r.data.id };
      setF(after);
      setSaved(JSON.stringify(after));
      toast("ok", status === "published" ? "Saved and published." : status === "archived" ? "Saved and archived." : "Saved as a draft.");
      for (const w of r.data.warnings ?? []) toast("info", w);
      if (isNew) router.replace(`${base}/questions/${r.data.id}`);
      else router.refresh();
    });
  };

  const changeType = async (t: QType) => {
    if (t === f.qtype) return;
    if (locked && isMatchType(t) !== isMatchType(f.qtype)) {
      toast("error", "Students have answered this question, so it cannot become this type. Duplicate it and change the copy.");
      return;
    }
    setF((x) => ({
      ...x,
      qtype: t,
      relation: t === "synonym_antonym" ? (x.relation === "antonym" ? "antonym" : "synonym") : t === "matching" ? "definition" : x.relation,
      placements: x.placements.filter((p) => {
        const st = data.stages.find((s) => s.game_id === p.game && s.stage === p.stage);
        return st && stageTakes(st, t, x.area);
      }),
      skill: null,
    }));
    if (!canChoose(t)) setAnswerMode("type");
  };

  const onDelete = async () => {
    if (!f.id) return;
    const ok = await confirm({
      title: "Delete this question?",
      body: locked ? (
        <>Students have answered it, so it cannot be deleted. Archive it instead: it leaves the games and its history stays.</>
      ) : (
        <>
          It is removed from the bank and from every game stage. <b>This cannot be undone.</b>
        </>
      ),
      confirm: locked ? "OK" : "Delete",
      danger: !locked,
    });
    if (!ok || locked) return;
    setBusy("delete");
    const r = await deleteQuestion(f.id);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    forgetDraft();
    setSaved(JSON.stringify(f));
    toast("ok", "Question deleted.");
    router.push(`${base}/questions`);
  };

  const onDuplicate = async () => {
    if (!f.id) return;
    if (dirty && !(await confirm({ title: "Duplicate without your changes?", body: "The copy is made from the saved version. Save first to include your changes.", confirm: "Duplicate" }))) return;
    setBusy("dup");
    const r = await duplicateQuestion(f.id);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", "Copy created as a draft. You are now editing the copy.");
    router.push(`${base}/questions/${r.data}`);
  };

  const insertBlank = () => {
    const el = document.getElementById("gz-prompt") as HTMLTextAreaElement | null;
    const at = el?.selectionStart ?? f.prompt.length;
    const v = `${f.prompt.slice(0, at)}${f.prompt.slice(0, at).endsWith(" ") || at === 0 ? "" : " "}___ ${f.prompt.slice(at).trimStart()}`;
    up("prompt", v);
  };

  const fits = (s: EditorStage) => stageTakes(s, f.qtype, f.area);
  const togglePlacement = (game: string, stage: number) =>
    up(
      "placements",
      f.placements.some((p) => p.game === game && p.stage === stage)
        ? f.placements.filter((p) => !(p.game === game && p.stage === stage))
        : [...f.placements, { game, stage }],
    );

  const errors = check?.errors ?? [];
  const warnings = check?.warnings ?? [];
  const fields = new Set(info.fields);
  const showOptions = fields.has("options") && (!canChoose(f.qtype) || answerMode === "choose");
  const showAnswers = fields.has("answers") && (!canChoose(f.qtype) || answerMode === "type");

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_26rem]">
      <div className="grid min-w-0 content-start gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <Link href={`${base}/questions`} className={btn.ghost}>
            ← Question Bank
          </Link>
          <h2 className="font-display text-2xl font-semibold text-navy-900">{isNew ? "New question" : "Edit question"}</h2>
          {!isNew && <StatusPill status={initial.status} />}
          {!isNew && <span className="font-mono text-xs text-muted">{f.id}</span>}
          {dirty && <Pill tone="gold">Unsaved changes</Pill>}
        </div>
        {recovered && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gold-300 bg-gold-100 px-4 py-2.5 text-sm text-navy-900">
            <span className="flex-1">
              ↺ You have unsaved changes from {new Date(recovered.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}.
            </span>
            <button
              type="button"
              className={btn.primary}
              onClick={() => {
                setF(normalizeForm(recovered.form));
                setRecovered(null);
              }}
            >
              Restore them
            </button>
            <button
              type="button"
              className={btn.ghost}
              onClick={() => {
                forgetDraft();
                setRecovered(null);
              }}
            >
              Discard
            </button>
          </div>
        )}
        {locked && (
          <p className="rounded-xl bg-navy-50 px-4 py-2.5 text-sm text-navy-800">
            ℹ Students have answered this question {initial.answered} time{initial.answered === 1 ? "" : "s"}. You can correct it; it cannot be deleted, only archived.
          </p>
        )}

        <Card>
          <p className={label}>Question type</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {QTYPES.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={f.qtype === t}
                onClick={() => changeType(t)}
                className={`rounded-xl border-2 px-2.5 py-2.5 text-left text-xs font-semibold transition ${
                  f.qtype === t ? "border-[#2f5bea] bg-[#eef2ff] text-[#1c3aa6]" : "border-navy-100 text-navy-900 hover:border-[#2f5bea]/50"
                }`}
              >
                <span aria-hidden className="block text-base">
                  {QTYPE_INFO[t].icon}
                </span>
                {QTYPE_INFO[t].label}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{info.help}</p>
        </Card>

        <Card className="grid gap-5">
          {canChoose(f.qtype) && (
            <div>
              <p className={label}>How do students answer?</p>
              <Segmented
                ariaLabel="Answer mode"
                value={answerMode}
                onChange={setAnswerMode}
                options={[
                  { v: "type", l: "They type it" },
                  { v: "choose", l: "They pick from options" },
                ]}
              />
            </div>
          )}

          {fields.has("clue") && (
            <div>
              <label className={label} htmlFor="gz-clue">
                Clue (definition or riddle)
              </label>
              <textarea id="gz-clue" className={`${input} min-h-20`} value={f.clue} onChange={(e) => up("clue", e.target.value)} maxLength={300} dir="ltr" />
            </div>
          )}

          {(fields.has("prompt") || f.qtype === "guess_word" || f.qtype === "sentence_order") && (
            <div>
              <div className="flex items-end justify-between gap-2">
                <label className={label} htmlFor="gz-prompt">
                  {info.promptLabel}
                </label>
                {info.promptHint && (
                  <button type="button" className={`${btn.ghost} mb-1 text-[#2449c4]`} onClick={insertBlank}>
                    + Insert blank ___
                  </button>
                )}
              </div>
              {isMatchType(f.qtype) ? (
                <input id="gz-prompt" className={input} value={f.prompt} onChange={(e) => up("prompt", e.target.value)} maxLength={60} dir="ltr" placeholder="e.g. ambitious" />
              ) : (
                <textarea
                  id="gz-prompt"
                  className={`${input} min-h-24`}
                  value={f.prompt}
                  onChange={(e) => up("prompt", e.target.value)}
                  maxLength={1000}
                  dir="ltr"
                  placeholder={f.qtype === "guess_word" ? "Guess the word from its definition." : f.qtype === "sentence_order" ? "Put the words in the right order." : ""}
                />
              )}
              {info.promptHint && <p className="mt-1 text-xs text-muted">{info.promptHint}</p>}
            </div>
          )}

          {fields.has("root") && (
            <div>
              <label className={label} htmlFor="gz-root">
                Root word
              </label>
              <input id="gz-root" className={`${input} max-w-xs`} value={f.root} onChange={(e) => up("root", e.target.value)} maxLength={60} dir="ltr" placeholder="e.g. decide" />
              <p className="mt-1 text-xs text-muted">The word students must change. You can leave it empty if it is written in brackets in the sentence.</p>
            </div>
          )}

          {fields.has("relation") && (
            <div>
              <p className={label}>The partner is a…</p>
              <Segmented
                ariaLabel="Relation"
                value={(f.relation || "synonym") as "synonym" | "antonym"}
                onChange={(v) => up("relation", v)}
                options={[
                  { v: "synonym", l: "Synonym (same meaning)" },
                  { v: "antonym", l: "Antonym (opposite)" },
                ]}
              />
            </div>
          )}

          {fields.has("pair") && (
            <div>
              <label className={label} htmlFor="gz-pair">
                {f.qtype === "matching" ? "Its definition" : f.relation === "antonym" ? "Its antonym" : "Its synonym"}
              </label>
              <input id="gz-pair" className={input} value={f.pair} onChange={(e) => up("pair", e.target.value)} maxLength={300} dir="ltr" />
              <p className="mt-1 text-xs text-muted">Each partner must be different from the others in the same unit, so the board has one right answer.</p>
            </div>
          )}

          {fields.has("truth") && (
            <div>
              <p className={label}>The statement is…</p>
              <div className="flex gap-2">
                {[
                  { v: true, l: "✓ True" },
                  { v: false, l: "✗ False" },
                ].map((o) => (
                  <button
                    key={String(o.v)}
                    type="button"
                    aria-pressed={f.truth === o.v}
                    onClick={() => up("truth", o.v)}
                    className={`min-w-28 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition ${
                      f.truth === o.v ? (o.v ? "border-teal-600 bg-teal-50 text-teal-800" : "border-crimson-600 bg-crimson-50 text-crimson-700") : "border-navy-100 text-navy-900"
                    }`}
                  >
                    {o.l}
                  </button>
                ))}
              </div>
            </div>
          )}

          {showOptions && (
            <div>
              <p className={label}>{f.qtype === "odd_one_out" ? "Words (mark the odd one out)" : "Options (mark the correct one)"}</p>
              <ListField
                name="gz-correct"
                values={f.options}
                onChange={(v) => up("options", v)}
                placeholder={(i) => `Option ${String.fromCharCode(65 + i)}`}
                min={2}
                max={6}
                addLabel="Add an option"
                correct={f.correct}
                onCorrect={(i) => up("correct", i < 0 ? null : i)}
              />
            </div>
          )}

          {fields.has("tokens") && (
            <div>
              <p className={label}>The sentence, in parts, in the correct order</p>
              <ListField values={f.tokens} onChange={(v) => up("tokens", v)} placeholder={(i) => `Part ${i + 1}`} min={1} max={12} addLabel="Add a part" ordered name="gz-tokens" />
              <SplitHelper onSplit={(parts) => up("tokens", parts)} />
            </div>
          )}

          {showAnswers && (
            <div>
              <p className={label}>
                {f.qtype === "guess_word" ? "The word to guess (then other accepted spellings)" : f.qtype === "sentence_order" ? "Other correct orders (optional)" : "Correct answer (then other accepted answers)"}
              </p>
              <ListField
                name="gz-answers"
                values={f.qtype === "sentence_order" && f.answers.length === 0 ? [""] : f.answers}
                onChange={(v) => up("answers", v)}
                placeholder={(i) => (f.qtype === "sentence_order" ? "Another correct sentence" : i === 0 ? "Correct answer" : "Also accepted")}
                min={f.qtype === "sentence_order" ? 0 : 1}
                max={8}
                addLabel={f.qtype === "sentence_order" ? "Add another correct order" : "Add another accepted answer"}
              />
              <p className="mt-1 text-xs text-muted">Capital letters, extra spaces and a full stop at the end are ignored when checking.</p>
            </div>
          )}

          {fields.has("mask") && (
            <div>
              <label className={label} htmlFor="gz-mask">
                Letters shown (optional)
              </label>
              <input
                id="gz-mask"
                className={`${input} max-w-xs font-mono tracking-widest`}
                value={f.mask}
                onChange={(e) => up("mask", e.target.value.toLowerCase())}
                maxLength={40}
                dir="ltr"
                placeholder="leave empty for automatic"
              />
              <p className="mt-1 text-xs text-muted">Use _ for hidden letters, e.g. a_bi_i_us for ambitious. Empty = the first letter and every third letter are shown.</p>
            </div>
          )}

          <div>
            <label className={label} htmlFor="gz-expl">
              Explanation <span className="font-normal text-muted">(students see it after answering; needed to publish)</span>
            </label>
            <textarea id="gz-expl" className={`${input} min-h-20`} value={f.explanation} onChange={(e) => up("explanation", e.target.value)} maxLength={1000} dir="ltr" />
            <p className="mt-1 text-xs text-muted">Say why the right answer is right, so a student who got it wrong learns something. It is never shown before they answer.</p>
          </div>
          <MediaFields value={f.media ?? {}} onChange={(m) => up("media", m)} />
        </Card>

        <Card className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="gz-unit">
              Unit
            </label>
            <select id="gz-unit" className={input} value={f.unit} onChange={(e) => up("unit", Number(e.target.value))}>
              {data.units.map((u) => (
                <option key={u.unit} value={u.unit}>
                  Unit {u.unit} · {u.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="gz-area">
              Skill
            </label>
            <select id="gz-area" className={input} value={f.area} onChange={(e) => up("area", e.target.value)}>
              {data.areas.filter((a) => a.is_active !== false || a.id === f.area).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <p className={label}>Difficulty</p>
            <Segmented ariaLabel="Difficulty" value={f.difficulty} onChange={(v) => up("difficulty", v)} options={LEVELS.map((l) => ({ v: l, l: LEVEL_LABEL[l] }))} />
          </div>
        </Card>

        <Card>
          <p className={label}>Use in games</p>
          <p className="-mt-1 mb-3 text-xs text-muted">
            Tick the stages where this question can appear. One question can be used in several games.
            {isMatchType(f.qtype) ? " Matching questions go in matching-board stages." : " Matching-board stages only take matching questions."}
          </p>
          {data.stages.length === 0 ? (
            <p className="text-sm text-muted">No game has stages yet.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {data.stages.map((s) => {
                const on = f.placements.some((p) => p.game === s.game_id && p.stage === s.stage);
                const ok = fits(s);
                return (
                  <label
                    key={`${s.game_id}-${s.stage}`}
                    className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition ${
                      !ok ? "cursor-not-allowed border-dashed border-navy-100 bg-navy-50/50" : on ? "cursor-pointer border-[#2f5bea] bg-[#eef2ff]" : "cursor-pointer border-navy-100 hover:border-[#2f5bea]/50"
                    }`}
                  >
                    <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={on} disabled={!ok && !on} onChange={() => togglePlacement(s.game_id, s.stage)} />
                    <span>
                      <span className={`block font-semibold ${ok ? "text-navy-900" : "text-muted"}`}>
                        Stage {s.stage} · {s.title}
                      </span>
                      <span className="text-xs text-muted">
                        {s.game_title}
                        {!s.is_active && " · stage off"}
                      </span>
                      {!ok && (
                        <span className="mt-0.5 block text-xs text-muted">
                          {stageRefusal(s, f.qtype, f.area, data.areas.find((a) => a.id === s.only_area)?.title)}
                        </span>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </Card>

        <div className="z-10 -mx-1 grid gap-3 [@media(min-height:760px)]:sticky [@media(min-height:760px)]:bottom-0 rounded-2xl border border-navy-100 bg-white/95 p-4 shadow-[0_-8px_24px_-12px_rgba(14,35,96,0.25)] backdrop-blur">
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btn.yellow} disabled={saving || errors.length > 0 || !f.explanation.trim()} onClick={() => save("published")} title={errors.length ? "Fix the problems first" : !f.explanation.trim() ? "Add an explanation first" : undefined}>
              {saving ? <Spinner /> : "✓"} Save & publish
            </button>
            <button type="button" className={btn.primary} disabled={saving} onClick={() => save("draft")}>
              Save as draft
            </button>
            {!isNew && initial.status !== "archived" && (
              <button type="button" className={btn.secondary} disabled={saving} onClick={() => save("archived")}>
                Archive
              </button>
            )}
            <span className="flex-1" />
            {!isNew && (
              <>
                <button type="button" className={btn.ghost} disabled={busy !== null} onClick={onDuplicate}>
                  {busy === "dup" ? <Spinner /> : "⧉"} Duplicate
                </button>
                <button type="button" className={`${btn.ghost} text-crimson-700`} disabled={busy !== null} onClick={onDelete}>
                  {busy === "delete" ? <Spinner /> : "🗑"} Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid content-start gap-4 xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:overflow-y-auto">
        <Card className={errors.length ? "border-crimson-600/30" : warnings.length ? "border-gold-300" : "border-teal-200"}>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-navy-900">Check</h3>
            {checking && <Spinner className="text-muted" />}
          </div>
          {!check ? (
            <p className="mt-2 text-sm text-muted">Checking…</p>
          ) : errors.length === 0 && warnings.length === 0 ? (
            <p className="mt-2 text-sm font-medium text-teal-800">✓ Ready to save.{f.explanation.trim() ? " It can be published." : " Add an explanation to publish it."}</p>
          ) : (
            <ul className="mt-2 grid gap-1.5 text-sm">
              {errors.map((e) => (
                <li key={e} className="flex gap-2 text-crimson-700">
                  <span aria-hidden>✕</span>
                  {e}
                </li>
              ))}
              {warnings.map((w) => (
                <li key={w} className="flex gap-2 text-amber-800">
                  <span aria-hidden>⚠</span>
                  <span>
                    {w}
                    {check.duplicate_of && (
                      <>
                        {" "}
                        <Link className="font-semibold underline" href={`${base}/questions/${check.duplicate_of}`} target="_blank">
                          Open it
                        </Link>
                      </>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="overflow-hidden rounded-2xl border border-navy-900">
          <div className="flex items-center justify-between bg-navy-950 px-4 py-2 text-xs font-semibold text-white/80">
            <span>Student preview</span>
            <span className="text-white/50">try it: answers are checked here only</span>
          </div>
          <div className="gz-preview">
            <QuestionPreview form={outgoing} />
          </div>
        </div>
      </div>
    </div>
  );
}

function SplitHelper({ onSplit }: { onSplit: (parts: string[]) => void }) {
  const [text, setText] = useState("");
  return (
    <details className="mt-3 rounded-xl bg-navy-50/70 px-3 py-2 text-sm">
      <summary className="cursor-pointer font-semibold text-[#2449c4]">Paste a whole sentence instead</summary>
      <div className="mt-2 flex flex-wrap gap-2">
        <input className={`${input} flex-1`} value={text} onChange={(e) => setText(e.target.value)} placeholder="Humour helps people relax" dir="ltr" />
        <button
          type="button"
          className={btn.secondary}
          disabled={text.trim().split(/\s+/).length < 3}
          onClick={() => {
            onSplit(text.trim().split(/\s+/).slice(0, 12));
            setText("");
          }}
        >
          Split into words
        </button>
      </div>
      <p className="mt-1 text-xs text-muted">Each word becomes a part. You can then join words into chunks (e.g. &quot;in the morning&quot;).</p>
    </details>
  );
}
