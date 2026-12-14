"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { deleteDialogue, saveDialogue, type DialogueForm, type DialogueTurn } from "@/app/[locale]/admin/game-zone/actions";
import { STATUSES } from "@/lib/game-zone/admin";
import { TALK_LEVELS } from "@/lib/game-zone/talk-town";
import { say, speechSupported, stopSpeaking } from "@/components/game-zone/speech";
import { Card, ErrorBox, PageHead, Pill, btn, input, label, useConfirm, useToast } from "./ui";

type Topic = { id: string; title: string; place: string; icon: string };
type Unit = { unit: number; title: string };

const STATUS_LABEL = { draft: "Draft (hidden)", published: "Published", archived: "Archived" } as const;
const noSubscribe = () => () => {};
const newTurn = (): DialogueTurn => ({ npc: "", options: ["", "", ""], correct: 0, explanation: "" });

export function emptyDialogue(): DialogueForm {
  return {
    topic: "",
    title: "",
    place: "",
    place_icon: "📍",
    character: "",
    character_icon: "🙂",
    voice: "female",
    intro: "",
    outro: "",
    unit: 1,
    difficulty: "easy",
    status: "draft",
    turns: [newTurn(), newTurn(), newTurn()],
  };
}

/**
 * The Talk Town dialogue editor: the scene (place, character, voice) and the
 * lines, each with the replies the student chooses from. Saving checks every
 * line with the question editor's own rules (gz_admin_save_dialogue).
 */
export function DialogueEditor({ initial, topics, units, base }: { initial: DialogueForm; topics: Topic[]; units: Unit[]; base: string }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [f, setF] = useState<DialogueForm>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = JSON.stringify(f) !== saved;
  const canSpeak = useSyncExternalStore(noSubscribe, speechSupported, () => false);
  const up = <K extends keyof DialogueForm>(k: K, v: DialogueForm[K]) => setF((x) => ({ ...x, [k]: v }));
  const upTurn = (i: number, t: Partial<DialogueTurn>) => setF((x) => ({ ...x, turns: x.turns.map((y, j) => (j === i ? { ...y, ...t } : y)) }));

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  useEffect(() => () => stopSpeaking(), []);

  const moveTurn = (i: number, d: -1 | 1) =>
    setF((x) => {
      const j = i + d;
      if (j < 0 || j >= x.turns.length) return x;
      const t = [...x.turns];
      [t[i], t[j]] = [t[j], t[i]];
      return { ...x, turns: t };
    });

  const save = async () => {
    setBusy(true);
    setError(null);
    const r = await saveDialogue(f);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setSaved(JSON.stringify(f));
    toast("ok", r.data.created ? "Dialogue created." : "Dialogue saved.");
    if (r.data.created || f.id !== r.data.id) router.push(`${base}/dialogues/${r.data.id}`);
    else router.refresh();
  };

  const remove = async () => {
    if (!f.id) return;
    const ok = await confirm({ title: "Delete this dialogue?", body: "All its lines are removed from the Question Bank. This cannot be undone.", confirm: "Delete", danger: true });
    if (!ok) return;
    setBusy(true);
    const r = await deleteDialogue(f.id);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("ok", "Dialogue deleted.");
    router.push(`${base}/dialogues`);
  };

  const listen = (text: string, who: "npc" | "student") =>
    say(text, { gender: who === "npc" ? f.voice : f.voice === "female" ? "male" : "female", rate: TALK_LEVELS[f.difficulty].rate });

  return (
    <>
      <PageHead
        title={f.id ? f.title || "Dialogue" : "New dialogue"}
        lead="Write what the character says, line by line, and the replies the student chooses from. The right reply is never spoken before the student answers."
        actions={
          <>
            <Link href={`${base}/dialogues`} className={btn.secondary}>
              ← All dialogues
            </Link>
            {f.id && (
              <button type="button" className={btn.danger} onClick={remove} disabled={busy || (f.answered ?? 0) > 0} title={(f.answered ?? 0) > 0 ? "Students have played it: archive it instead." : undefined}>
                Delete
              </button>
            )}
          </>
        }
      />
      {error && <ErrorBox>{error}</ErrorBox>}
      {f.statuses && f.statuses.length > 1 && (
        <p className="mb-4 rounded-xl bg-gold-400/20 px-4 py-2 text-sm text-navy-900">Its lines have different statuses: saving gives them all the status chosen below.</p>
      )}

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <Card className="grid content-start gap-4">
          <h3 className="font-semibold text-navy-900">The scene</h3>
          <div>
            <label className={label} htmlFor="dl-topic">
              Function
            </label>
            <select
              id="dl-topic"
              className={input}
              value={f.topic}
              onChange={(e) => {
                const t = topics.find((x) => x.id === e.target.value);
                setF((x) => ({ ...x, topic: e.target.value, place: x.place || t?.place || "", place_icon: x.place_icon === "📍" && t ? t.icon : x.place_icon }));
              }}
            >
              <option value="">Choose…</option>
              {topics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.icon} {t.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="dl-title">
              Title
            </label>
            <input id="dl-title" className={input} value={f.title} maxLength={120} onChange={(e) => up("title", e.target.value)} placeholder="The wrong size" />
          </div>
          <div className="grid grid-cols-[5rem_1fr] gap-3">
            <div>
              <label className={label} htmlFor="dl-picon">
                Icon
              </label>
              <input id="dl-picon" className={`${input} text-center`} value={f.place_icon} maxLength={8} onChange={(e) => up("place_icon", e.target.value)} />
            </div>
            <div>
              <label className={label} htmlFor="dl-place">
                Place
              </label>
              <input id="dl-place" className={input} value={f.place} maxLength={60} onChange={(e) => up("place", e.target.value)} placeholder="Shop" />
            </div>
          </div>
          <div className="grid grid-cols-[5rem_1fr] gap-3">
            <div>
              <label className={label} htmlFor="dl-cicon">
                Icon
              </label>
              <input id="dl-cicon" className={`${input} text-center`} value={f.character_icon} maxLength={8} onChange={(e) => up("character_icon", e.target.value)} />
            </div>
            <div>
              <label className={label} htmlFor="dl-char">
                Who the student talks to
              </label>
              <input id="dl-char" className={input} value={f.character} maxLength={60} onChange={(e) => up("character", e.target.value)} placeholder="The shop assistant" />
            </div>
          </div>
          <p className="-mt-2 text-xs text-muted">Use one simple emoji: joined emoji show as two pictures on some computers.</p>
          <fieldset>
            <legend className={label}>Voice</legend>
            <div className="flex gap-4 text-sm">
              {(["female", "male"] as const).map((v) => (
                <label key={v} className="flex items-center gap-2">
                  <input type="radio" name="dl-voice" checked={f.voice === v} onChange={() => up("voice", v)} /> {v === "female" ? "Woman" : "Man"}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label className={label} htmlFor="dl-intro">
              Introduction (shown before the conversation)
            </label>
            <textarea id="dl-intro" className={input} rows={2} maxLength={500} value={f.intro} onChange={(e) => up("intro", e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="dl-outro">
              Last words of the character
            </label>
            <textarea id="dl-outro" className={input} rows={2} maxLength={300} value={f.outro} onChange={(e) => up("outro", e.target.value)} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={label} htmlFor="dl-unit">
                Unit
              </label>
              <select id="dl-unit" className={input} value={f.unit} onChange={(e) => up("unit", Number(e.target.value))}>
                {units.map((u) => (
                  <option key={u.unit} value={u.unit}>
                    {u.unit} · {u.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="dl-level">
                Level
              </label>
              <select id="dl-level" className={input} value={f.difficulty} onChange={(e) => up("difficulty", e.target.value as DialogueForm["difficulty"])}>
                {(["easy", "medium", "hard"] as const).map((d) => (
                  <option key={d} value={d}>
                    {TALK_LEVELS[d].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="dl-status">
                Status
              </label>
              <select id="dl-status" className={input} value={f.status} onChange={(e) => up("status", e.target.value as DialogueForm["status"])}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-xs text-muted">
            Students only meet a dialogue when every line is published. The unit is only a label for the Question Bank filters: Talk Town is played by
            function, with the dialogues of every unit.
          </p>
        </Card>

        <div className="grid content-start gap-4">
          {f.turns.map((t, i) => (
            <Card key={i} className="grid gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-semibold text-navy-900">Line {i + 1}</h3>
                {t.status && t.status !== f.status && <Pill tone="gold">{t.status}</Pill>}
                <div className="ms-auto flex gap-1">
                  <button type="button" className={btn.ghost} onClick={() => moveTurn(i, -1)} disabled={i === 0} aria-label={`Move line ${i + 1} up`}>
                    ↑
                  </button>
                  <button type="button" className={btn.ghost} onClick={() => moveTurn(i, 1)} disabled={i === f.turns.length - 1} aria-label={`Move line ${i + 1} down`}>
                    ↓
                  </button>
                  <button
                    type="button"
                    className={btn.ghost}
                    onClick={() => setF((x) => ({ ...x, turns: x.turns.filter((_, j) => j !== i) }))}
                    disabled={f.turns.length <= 1}
                    aria-label={`Remove line ${i + 1}`}
                  >
                    ✕
                  </button>
                </div>
              </div>
              <div>
                <label className={label} htmlFor={`dl-npc-${i}`}>
                  {f.character_icon} {f.character || "The character"} says
                </label>
                <div className="flex gap-2">
                  <textarea id={`dl-npc-${i}`} className={input} rows={2} maxLength={500} value={t.npc} onChange={(e) => upTurn(i, { npc: e.target.value })} />
                  {canSpeak && (
                    <button type="button" className={btn.secondary} onClick={() => listen(t.npc, "npc")} title="Listen" aria-label={`Listen to line ${i + 1}`}>
                      🔊
                    </button>
                  )}
                </div>
              </div>
              <fieldset className="grid gap-2">
                <legend className={label}>Replies (choose the right one)</legend>
                {t.options.map((o, k) => (
                  <div key={k} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name={`dl-correct-${i}`}
                      checked={t.correct === k}
                      onChange={() => upTurn(i, { correct: k })}
                      aria-label={`Reply ${k + 1} is the right one`}
                    />
                    <input
                      className={`${input} ${t.correct === k ? "border-emerald-500 bg-emerald-50" : ""}`}
                      value={o}
                      maxLength={300}
                      onChange={(e) => upTurn(i, { options: t.options.map((x, m) => (m === k ? e.target.value : x)) })}
                      placeholder={t.correct === k ? "The right reply" : "A reply that does not fit"}
                    />
                    {canSpeak && t.correct === k && (
                      <button type="button" className={btn.ghost} onClick={() => listen(o, "student")} title="Listen" aria-label="Listen to the right reply">
                        🔊
                      </button>
                    )}
                    {t.options.length > 2 && (
                      <button
                        type="button"
                        className={btn.ghost}
                        aria-label={`Remove reply ${k + 1}`}
                        onClick={() => upTurn(i, { options: t.options.filter((_, m) => m !== k), correct: t.correct > k ? t.correct - 1 : t.correct === k ? 0 : t.correct })}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                {t.options.length < 4 && (
                  <button type="button" className={`${btn.ghost} justify-self-start`} onClick={() => upTurn(i, { options: [...t.options, ""] })}>
                    ＋ Reply
                  </button>
                )}
              </fieldset>
              <div>
                <label className={label} htmlFor={`dl-why-${i}`}>
                  Why (shown after answering)
                </label>
                <input id={`dl-why-${i}`} className={input} maxLength={1000} value={t.explanation} onChange={(e) => upTurn(i, { explanation: e.target.value })} />
              </div>
            </Card>
          ))}
          {f.turns.length < 20 && (
            <button type="button" className={btn.secondary} onClick={() => setF((x) => ({ ...x, turns: [...x.turns, newTurn()] }))}>
              ＋ Add a line
            </button>
          )}
        </div>
      </div>

      <div className="sticky bottom-3 z-10 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-navy-100 bg-white/95 p-3 shadow-lg backdrop-blur">
        <button type="button" className={btn.primary} onClick={save} disabled={busy || !dirty}>
          {busy ? "Saving…" : f.id ? "Save dialogue" : "Create dialogue"}
        </button>
        {dirty ? <Pill tone="gold">Unsaved changes</Pill> : <span className="text-sm text-muted">All changes saved.</span>}
      </div>
    </>
  );
}
