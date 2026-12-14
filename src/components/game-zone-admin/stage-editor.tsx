"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { saveStage, setStageQuestions, type StageInput } from "@/app/[locale]/admin/game-zone/actions";
import { LEVEL_LABEL, QTYPE_INFO, questionTitle, type BankRow } from "@/lib/game-zone/admin";
import { Card, ErrorBox, Pill, Spinner, StatusPill, btn, input, label, useConfirm, useToast } from "./ui";

export type StageRow = StageInput & { mode: "board" | "single" | "dialogue"; updated_at: string };
type Q = BankRow & { kind: string };

const SHIFT_LABEL: Record<string, string> = { "-1": "One level easier", "0": "Same as the student's choice", "1": "One level harder" };

function StageSettings({ stage }: { stage: StageRow }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const saved = useMemo<StageInput>(
    () => ({
      game_id: stage.game_id,
      stage: stage.stage,
      title: stage.title,
      label: stage.label,
      tagline: stage.tagline,
      description: stage.description,
      how_to: stage.how_to,
      hint_ar: stage.hint_ar,
      need: stage.need,
      time_factor: Number(stage.time_factor),
      level_shift: stage.level_shift,
      order_mode: stage.order_mode,
      is_active: stage.is_active,
    }),
    [stage],
  );
  const [v, setV] = useState<StageInput>(saved);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);
  const up = <K extends keyof StageInput>(k: K, val: StageInput[K]) => setV((x) => ({ ...x, [k]: val }));

  const save = async () => {
    if (!v.is_active && stage.is_active) {
      const ok = await confirm({
        title: `Switch off stage ${stage.stage}?`,
        body: "Adventures skip it from the next stage on. Students who are already past it keep their keys and XP.",
        confirm: "Switch off",
      });
      if (!ok) return;
    }
    setBusy(true);
    setError(null);
    const r = await saveStage(v);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("ok", `Stage ${stage.stage} saved.`);
    router.refresh();
  };

  return (
    <Card className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold text-navy-900">Stage settings</h3>
        <Pill tone={stage.mode === "board" ? "cobalt" : stage.mode === "dialogue" ? "gold" : "navy"}>
          {stage.mode === "board" ? "Matching boards" : stage.mode === "dialogue" ? "Conversations" : "One question at a time"}
        </Pill>
        {dirty && <Pill tone="gold">Unsaved</Pill>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="st-title">
            Title
          </label>
          <input id="st-title" className={input} value={v.title} maxLength={80} onChange={(e) => up("title", e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="st-label">
            Skill label <span className="font-normal text-muted">(e.g. Definitions)</span>
          </label>
          <input id="st-label" className={input} value={v.label} maxLength={60} onChange={(e) => up("label", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="st-tag">
            Tagline
          </label>
          <input id="st-tag" className={input} value={v.tagline} maxLength={160} onChange={(e) => up("tagline", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="st-desc">
            Description <span className="font-normal text-muted">(shown before the stage starts)</span>
          </label>
          <textarea id="st-desc" className={`${input} min-h-20`} value={v.description} maxLength={1000} onChange={(e) => up("description", e.target.value)} />
        </div>
        <div className="sm:col-span-2">
          <p className={label}>How to play (up to 6 steps)</p>
          <ol className="grid gap-2">
            {v.how_to.map((h, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-2.5 w-5 text-sm text-muted">{i + 1}.</span>
                <input
                  className={input}
                  value={h}
                  maxLength={200}
                  aria-label={`Step ${i + 1}`}
                  onChange={(e) => up("how_to", v.how_to.map((x, j) => (j === i ? e.target.value : x)))}
                />
                <button type="button" className={btn.ghost} aria-label={`Remove step ${i + 1}`} onClick={() => up("how_to", v.how_to.filter((_, j) => j !== i))}>
                  ✕
                </button>
              </li>
            ))}
          </ol>
          {v.how_to.length < 6 && (
            <button type="button" className={`${btn.ghost} mt-1`} onClick={() => up("how_to", [...v.how_to, ""])}>
              + Add a step
            </button>
          )}
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="st-ar">
            Hint in Arabic
          </label>
          <input id="st-ar" dir="rtl" className={input} value={v.hint_ar} maxLength={400} onChange={(e) => up("hint_ar", e.target.value)} />
        </div>
      </div>

      <div className="grid gap-4 border-t border-navy-100 pt-4 sm:grid-cols-2">
        <div>
          <label className={label} htmlFor="st-need">
            Correct answers to win the key
          </label>
          <input id="st-need" type="number" min={1} max={50} className={`${input} max-w-28`} value={v.need} onChange={(e) => up("need", Number(e.target.value))} />
          <p className="mt-1 text-xs text-muted">{stage.mode === "board" ? "Each matched pair counts as one." : "Wrong answers come back at the end of the stage."}</p>
        </div>
        <div>
          <label className={label} htmlFor="st-time">
            Timer
          </label>
          <select id="st-time" className={input} value={String(v.time_factor)} onChange={(e) => up("time_factor", Number(e.target.value))}>
            {[0.5, 0.75, 1, 1.25, 1.5, 2, 3].map((t) => (
              <option key={t} value={String(t)}>
                {t === 1 ? "Normal (Easy 45 s · Medium 35 s · Hard 25 s)" : `${t}× (Easy ${Math.round(45 * t)} s · Medium ${Math.round(35 * t)} s · Hard ${Math.round(25 * t)} s)`}
              </option>
            ))}
            {![0.5, 0.75, 1, 1.25, 1.5, 2, 3].includes(v.time_factor) && <option value={String(v.time_factor)}>{v.time_factor}×</option>}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="st-shift">
            Question level
          </label>
          <select id="st-shift" className={input} value={String(v.level_shift)} onChange={(e) => up("level_shift", Number(e.target.value))}>
            {["-1", "0", "1"].map((s) => (
              <option key={s} value={s}>
                {SHIFT_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="st-order">
            Question order
          </label>
          <select id="st-order" className={input} value={v.order_mode} onChange={(e) => up("order_mode", e.target.value as StageInput["order_mode"])}>
            <option value="random">Random (closest level first)</option>
            <option value="fixed">The order of the list below</option>
          </select>
        </div>
        <label className="flex items-start gap-3 text-sm sm:col-span-2">
          <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={v.is_active} onChange={(e) => up("is_active", e.target.checked)} />
          <span>
            <b className="text-navy-900">Stage switched on</b>
            <span className="block text-muted">A stage that is off, or has no published question for a unit, is skipped for that unit.</span>
          </span>
        </label>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex gap-2">
        <button type="button" className={btn.primary} disabled={busy || !dirty} onClick={save}>
          {busy && <Spinner />} Save stage
        </button>
        {dirty && (
          <button type="button" className={btn.ghost} onClick={() => setV(saved)}>
            Undo changes
          </button>
        )}
      </div>
    </Card>
  );
}

function QuestionLine({ q, base }: { q: Q; base: string }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-sm text-navy-900" title={questionTitle(q)}>
        {QTYPE_INFO[q.qtype]?.icon} {questionTitle(q)}
      </span>
      <span className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
        <Link href={`${base}/questions/${q.id}`} target="_blank" className="font-mono hover:underline">
          {q.id}
        </Link>
        · {QTYPE_INFO[q.qtype]?.label} · {LEVEL_LABEL[q.difficulty]} · {q.skill}
        {q.status !== "published" && <StatusPill status={q.status} />}
      </span>
    </span>
  );
}

function StageQuestions({ game, stage, unit, placed, pool, base }: { game: string; stage: StageRow; unit: number; placed: Q[]; pool: Q[]; base: string }) {
  const router = useRouter();
  const toast = useToast();
  const [list, setList] = useState<Q[]>(placed);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = list.map((q) => q.id).join() !== placed.map((q) => q.id).join();
  const inList = useMemo(() => new Set(list.map((q) => q.id)), [list]);
  const published = list.filter((q) => q.status === "published").length;
  const available = pool.filter(
    (q) => !inList.has(q.id) && (!search.trim() || `${q.id} ${questionTitle(q)} ${q.skill}`.toLowerCase().includes(search.trim().toLowerCase())),
  );

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const move = (i: number, d: -1 | 1) =>
    setList((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  const save = async () => {
    setBusy(true);
    setError(null);
    const r = await setStageQuestions(game, stage.stage, unit, list.map((q) => q.id));
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("ok", "Stage questions saved.");
    router.refresh();
  };

  const enough = stage.mode === "board" ? published >= 4 : published >= stage.need;
  return (
    <div className="grid gap-5 2xl:grid-cols-2">
      <Card className="grid content-start gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-navy-900">In this stage · Unit {unit}</h3>
          <Pill tone={published === 0 ? "red" : enough ? "green" : "gold"}>
            {published} published{stage.mode === "single" ? ` · ${stage.need} needed to win` : ""}
          </Pill>
          {dirty && <Pill tone="gold">Unsaved</Pill>}
        </div>
        {published === 0 ? (
          <p className="text-sm text-muted">No published question: this stage is skipped for Unit {unit}.</p>
        ) : (
          !enough && (
            <p className="text-sm text-muted">
              {stage.mode === "board"
                ? "Fewer than 4 pairs: boards will be small."
                : "Fewer questions than needed: wrong answers will come back until the student reaches the target."}
            </p>
          )
        )}
        {list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-navy-100 px-4 py-6 text-center text-sm text-muted">Add questions from the list.</p>
        ) : (
          <ol className="grid gap-1.5">
            {list.map((q, i) => (
              <li key={q.id} className="flex items-center gap-2 rounded-xl border border-navy-100 px-3 py-2">
                <span className="w-6 text-xs text-muted tabular-nums">{i + 1}</span>
                <QuestionLine q={q} base={base} />
                <span className="flex shrink-0">
                  <button type="button" className={`${btn.ghost} px-2`} aria-label={`Move ${q.id} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                    ↑
                  </button>
                  <button type="button" className={`${btn.ghost} px-2`} aria-label={`Move ${q.id} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                    ↓
                  </button>
                  <button type="button" className={`${btn.ghost} px-2 text-crimson-700`} aria-label={`Take ${q.id} out of the stage`} onClick={() => setList((l) => l.filter((x) => x.id !== q.id))}>
                    ✕
                  </button>
                </span>
              </li>
            ))}
          </ol>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn.primary} disabled={busy || !dirty} onClick={save}>
            {busy && <Spinner />} Save questions
          </button>
          {dirty && (
            <button type="button" className={btn.ghost} onClick={() => setList(placed)}>
              Undo changes
            </button>
          )}
        </div>
        <p className="text-xs text-muted">Taking a question out of a stage keeps it in the bank and keeps students&apos; past answers.</p>
      </Card>

      <Card className="grid content-start gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-navy-900">Add from the bank · Unit {unit}</h3>
          <Link href={`${base}/questions/new?unit=${unit}&game=${game}&stage=${stage.stage}${stage.mode === "board" ? "&type=matching" : ""}`} className={btn.secondary}>
            + New question
          </Link>
        </div>
        <input
          className={input}
          type="search"
          placeholder="Search by word, ID or skill"
          aria-label="Search questions to add"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <p className="text-xs text-muted">
          {stage.mode === "board" ? "Only matching and synonym / antonym questions fit this stage." : "Every type except matching and synonym / antonym fits this stage."} A question can be in several stages and games.
        </p>
        {available.length === 0 ? (
          <p className="rounded-xl border border-dashed border-navy-100 px-4 py-6 text-center text-sm text-muted">
            {pool.length === 0 ? `No question of this kind in Unit ${unit} yet.` : "Nothing else matches."}
          </p>
        ) : (
          <ul className="grid max-h-[32rem] gap-1.5 overflow-y-auto pe-1">
            {available.slice(0, 200).map((q) => (
              <li key={q.id} className="flex items-center gap-2 rounded-xl border border-navy-100 px-3 py-2">
                <QuestionLine q={q} base={base} />
                <button type="button" className={`${btn.secondary} shrink-0 px-3`} aria-label={`Add ${q.id}`} onClick={() => setList((l) => [...l, q])}>
                  + Add
                </button>
              </li>
            ))}
          </ul>
        )}
        {available.length > 200 && <p className="text-xs text-muted">Showing 200 of {available.length}. Search to narrow the list.</p>}
        {available.length > 1 && (
          <button type="button" className={btn.ghost} onClick={() => setList((l) => [...l, ...available.slice(0, 200)])}>
            + Add all {Math.min(200, available.length)} shown
          </button>
        )}
      </Card>
    </div>
  );
}

export function StageEditor({
  base,
  games,
  game,
  units,
  unit,
  stages,
  stage,
  published,
  placed,
  pool,
}: {
  base: string;
  games: { id: string; title: string }[];
  game: string;
  units: { unit: number; title: string; is_active: boolean }[];
  unit: number;
  stages: StageRow[];
  stage: StageRow;
  published: Record<number, number>;
  placed: Q[];
  pool: Q[];
}) {
  const router = useRouter();
  const href = (p: { game?: string; stage?: number; unit?: number }) =>
    `${base}/stages?game=${p.game ?? game}&stage=${p.stage ?? stage.stage}&unit=${p.unit ?? unit}`;
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className={label} htmlFor="sg-game">
            Game
          </label>
          <select id="sg-game" className={input} value={game} onChange={(e) => router.push(`${base}/stages?game=${e.target.value}`)}>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="sg-unit">
            Unit
          </label>
          <select id="sg-unit" className={input} value={unit} onChange={(e) => router.push(href({ unit: Number(e.target.value) }))}>
            {units.map((u) => (
              <option key={u.unit} value={u.unit}>
                {u.unit}. {u.title}
                {u.is_active ? "" : " (off)"}
              </option>
            ))}
          </select>
        </div>
      </div>

      <nav aria-label="Stages" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {stages.map((s) => {
          const n = published[s.stage] ?? 0;
          const on = s.stage === stage.stage;
          return (
            <Link
              key={s.stage}
              href={href({ stage: s.stage })}
              aria-current={on ? "page" : undefined}
              className={`rounded-2xl border px-3 py-3 transition ${on ? "border-[#2f5bea] bg-[#eef2ff] shadow-sm" : "border-navy-100 bg-white hover:border-navy-700/40"}`}
            >
              <span className="block text-xs font-semibold text-muted">Stage {s.stage}</span>
              <span className="block truncate font-semibold text-navy-900">{s.title}</span>
              <span className="mt-1 flex flex-wrap gap-1">
                {!s.is_active ? <Pill tone="red">Off</Pill> : n === 0 ? <Pill tone="red">Skipped</Pill> : <Pill tone="green">{n} ready</Pill>}
              </span>
            </Link>
          );
        })}
      </nav>

      {stage.mode === "dialogue" ? (
        // A conversation stage plays whole dialogues: their lines are managed in the dialogue editor.
        <Card>
          <h3 className="font-semibold text-navy-900">Conversations</h3>
          <p className="mt-1 text-sm text-muted">
            This stage plays one whole dialogue per visit. Its lines are added, ordered and published in the Dialogues section, not here.
          </p>
          <Link href={`${base}/dialogues`} className={`${btn.secondary} mt-3`}>
            💬 Open Dialogues
          </Link>
        </Card>
      ) : (
        <StageQuestions game={game} stage={stage} unit={unit} placed={placed} pool={pool} base={base} />
      )}
      <StageSettings stage={stage} />
    </div>
  );
}
