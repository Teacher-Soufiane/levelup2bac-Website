"use client";

import { useEffect, useMemo, useState } from "react";
import { SKILL_LABELS } from "@/lib/game-zone/lost-treasure";
import type { GzAnswerResult, GzQuestion, GzRound } from "@/lib/game-zone/types";
import { supabaseUrl } from "@/lib/supabase/env";
import { WithBlanks } from "./ui";

/**
 * The three question types of the Game Zone engine. They only collect the
 * player's answer; grading and points always come back from the server.
 */

type Shown = { correct: boolean; answer: string | null } | null;

/** Optional picture and sound of a question, shown above it. */
export function QuestionMedia({ media }: { media?: GzQuestion["media"] }) {
  if (!media?.image && !media?.audio) return null;
  const url = (path: string) => `${supabaseUrl}/storage/v1/object/public/game-media/${path}`;
  return (
    <div className="mb-4 grid justify-items-center gap-3">
      {media.image && (
        // eslint-disable-next-line @next/next/no-img-element -- teacher-uploaded picture served by storage
        <img src={url(media.image)} alt="" className="max-h-56 w-auto max-w-full rounded-xl object-contain" />
      )}
      {media.audio && <audio controls preload="none" src={url(media.audio)} className="w-full max-w-sm" aria-label="Listen" />}
    </div>
  );
}

export function SkillTag({ skill }: { skill: string }) {
  return (
    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#8fb2ff] uppercase">
      {SKILL_LABELS[skill] ?? skill}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Multiple choice (Danger Bridge, Ancient Temple, Final Guardian)
// ---------------------------------------------------------------------------
export function ChoiceQuestion({
  question,
  busy,
  shown,
  onSubmit,
}: {
  question: GzQuestion;
  busy: boolean;
  shown: Shown;
  onSubmit: (response: string[]) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const options = useMemo(() => question.payload.options ?? [], [question.payload.options]);
  const locked = busy || shown !== null;

  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= options.length) setPicked(options[n - 1].id);
      if (e.key === "Enter" && picked) onSubmit([picked]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, options, picked, onSubmit]);

  const state = (o: { id: string; text: string }) => {
    if (!shown) return picked === o.id ? "selected" : "idle";
    if (o.text === shown.answer) return "right";
    if (o.id === picked && !shown.correct) return "wrong";
    return "dim";
  };

  return (
    <div>
      <div className="mb-2"><SkillTag skill={question.skill} /></div>
      <h2 className="text-xl leading-relaxed font-bold sm:text-2xl" dir="ltr">
        <WithBlanks text={question.prompt} />
      </h2>
      <div className="mt-6 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Answers">
        {options.map((o, i) => (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={picked === o.id}
            disabled={locked}
            data-state={state(o)}
            onClick={() => setPicked(o.id)}
            className={`gz-option flex items-center gap-3 ${state(o) === "wrong" ? "gz-shake" : ""}`}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-sm font-black">
              {String.fromCharCode(65 + i)}
            </span>
            <span className="font-semibold" dir="ltr">{o.text}</span>
          </button>
        ))}
      </div>
      {!shown && (
        <div className="mt-6 flex justify-center">
          <button type="button" className="gz-btn gz-btn-gold min-w-48" disabled={!picked || busy} onClick={() => picked && onSubmit([picked])}>
            {busy ? "Checking…" : "Check answer"}
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Missing letters / guess the word / riddles (Secret Code)
// ---------------------------------------------------------------------------
const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

export function LettersQuestion({
  question,
  busy,
  shown,
  onSubmit,
}: {
  question: GzQuestion;
  busy: boolean;
  shown: Shown;
  onSubmit: (response: string[]) => void;
}) {
  const mask = question.payload.mask ?? "";
  const blanks = useMemo(() => [...mask].map((c, i) => (c === "_" ? i : -1)).filter((i) => i >= 0), [mask]);
  const [typed, setTyped] = useState<string[]>([]);
  const locked = busy || shown !== null;
  const full = typed.length === blanks.length;
  const word = [...mask].map((c, i) => (c === "_" ? (typed[blanks.indexOf(i)] ?? "") : c)).join("");

  useEffect(() => {
    if (locked) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[a-z]$/i.test(e.key)) setTyped((t) => (t.length < blanks.length ? [...t, e.key.toLowerCase()] : t));
      else if (e.key === "Backspace") setTyped((t) => t.slice(0, -1));
      else if (e.key === "Enter" && full) onSubmit([word]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, blanks.length, full, word, onSubmit]);

  return (
    <div>
      <div className="mb-2"><SkillTag skill={question.skill} /></div>
      <p className="text-sm font-semibold text-white/70">{question.prompt}</p>
      <h2 className="mt-1 text-xl leading-relaxed font-bold sm:text-2xl" dir="ltr">
        <WithBlanks text={question.payload.clue ?? ""} />
      </h2>

      <div className={`mt-6 flex flex-wrap justify-center gap-1.5 ${shown && !shown.correct ? "gz-shake" : ""}`} dir="ltr" aria-label={`Your word: ${word.replace(/_/g, " blank ")}`}>
        {[...mask].map((c, i) => {
          if (c !== "_") {
            return c === "-" || c === " " ? (
              <span key={i} className="gz-letter text-white/60">{c}</span>
            ) : (
              <span key={i} className="gz-letter gz-letter-fixed">{c}</span>
            );
          }
          const k = blanks.indexOf(i);
          return (
            <span
              key={i}
              className="gz-letter gz-letter-slot"
              data-filled={typed[k] ? "1" : "0"}
              data-active={!locked && k === typed.length ? "1" : "0"}
            >
              {typed[k] ?? ""}
            </span>
          );
        })}
      </div>
      {shown && !shown.correct && shown.answer && (
        <p className="mt-3 text-center text-sm text-white/70">
          The word was <strong className="text-[#ffd84d] uppercase" dir="ltr">{shown.answer}</strong>
        </p>
      )}

      {!shown && (
        <>
          <div className="mx-auto mt-6 max-w-lg space-y-1.5" dir="ltr">
            {ROWS.map((row, r) => (
              <div key={row} className="flex justify-center gap-1">
                {r === 2 && <span className="w-4" />}
                {[...row].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    disabled={locked || full}
                    onClick={() => setTyped((t) => (t.length < blanks.length ? [...t, ch] : t))}
                    className="h-11 min-w-0 flex-1 rounded-lg bg-white/10 text-base font-bold uppercase hover:bg-white/20 disabled:opacity-40 sm:max-w-11"
                  >
                    {ch}
                  </button>
                ))}
                {r === 2 && (
                  <button
                    type="button"
                    disabled={locked || typed.length === 0}
                    onClick={() => setTyped((t) => t.slice(0, -1))}
                    className="h-11 rounded-lg bg-white/10 px-3 text-sm font-bold hover:bg-white/20 disabled:opacity-40"
                    aria-label="Delete letter"
                  >
                    ⌫
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-center">
            <button type="button" className="gz-btn gz-btn-gold min-w-48" disabled={!full || busy} onClick={() => onSubmit([word])}>
              {busy ? "Checking…" : "Check"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Matching board (Word Hunter)
// ---------------------------------------------------------------------------
type PairState = { status: "open" | "right" | "missed"; target: string | null };

export function MatchBoard({
  round,
  expired,
  onAnswer,
  onFinished,
}: {
  round: GzRound;
  /** Time ran out: the remaining pairs are sent as unanswered. */
  expired: boolean;
  onAnswer: (questionId: string, target: string) => Promise<GzAnswerResult | null>;
  onFinished: () => void;
}) {
  const [pairs, setPairs] = useState<Record<string, PairState>>(() =>
    Object.fromEntries(
      round.questions.map((q) => [q.id, { status: q.answered ? (q.correct ? "right" : "missed") : "open", target: q.solved }]),
    ),
  );
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState<string | null>(null);
  const [note, setNote] = useState<{ word: string; correct: boolean; answer: string | null; explanation: string } | null>(null);
  const targets = round.targets ?? [];
  const used = new Set(Object.values(pairs).map((p) => p.target).filter(Boolean) as string[]);
  const allDone = round.questions.every((q) => pairs[q.id]?.status !== "open");

  const choose = async (target: string) => {
    if (!selected || busy) return;
    const q = round.questions.find((x) => x.id === selected);
    if (!q) return;
    setBusy(true);
    const res = await onAnswer(q.id, target);
    setBusy(false);
    setSelected(null);
    if (!res) return;
    setPairs((p) => ({ ...p, [q.id]: { status: res.correct ? "right" : "missed", target: res.answer } }));
    if (!res.correct) {
      setShake(target);
      setTimeout(() => setShake(null), 450);
    }
    setNote({ word: q.prompt, correct: res.correct, answer: res.answer, explanation: res.explanation });
  };

  // Time's up: send each remaining pair as unanswered, one by one.
  useEffect(() => {
    if (!expired) return;
    let stop = false;
    (async () => {
      for (const q of round.questions) {
        if (stop) return;
        if (pairs[q.id]?.status !== "open") continue;
        const res = await onAnswer(q.id, "");
        if (res) setPairs((p) => ({ ...p, [q.id]: { status: res.correct ? "right" : "missed", target: res.answer } }));
      }
    })();
    return () => {
      stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);

  const skills = new Set(round.questions.map((q) => q.skill));
  const heading =
    skills.size > 1
      ? "Second chance! Match each word with its partner."
      : skills.has("synonym")
        ? "Match each word with its synonym (same meaning)."
        : skills.has("antonym")
          ? "Match each word with its antonym (opposite)."
          : "Match each word with its definition.";

  return (
    <div>
      <h2 className="text-lg font-bold sm:text-xl">{heading}</h2>
      <p className="mt-1 text-sm text-white/60">Tap a word, then tap its partner.</p>
      <div className="mt-5 grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 sm:gap-5" dir="ltr">
        <ul className="space-y-2.5">
          {round.questions.map((q) => {
            const p = pairs[q.id];
            const isSel = selected === q.id;
            return (
              <li key={q.id}>
                <button
                  type="button"
                  disabled={p.status !== "open" || busy || expired}
                  onClick={() => setSelected(isSel ? null : q.id)}
                  aria-pressed={isSel}
                  data-state={p.status === "right" ? "right" : p.status === "missed" ? "wrong" : isSel ? "selected" : "idle"}
                  className="gz-option flex min-h-14 flex-col items-start justify-center"
                >
                  <span className="text-base font-extrabold sm:text-lg">{q.prompt}</span>
                  {skills.size > 1 && <span className="text-[10px] font-bold tracking-wider text-[#8fb2ff] uppercase">{SKILL_LABELS[q.skill]}</span>}
                  {p.status !== "open" && p.target && <span className="mt-0.5 text-xs text-white/70">→ {p.target}</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="space-y-2.5">
          {targets.map((t) => {
            const taken = used.has(t);
            return (
              <li key={t}>
                <button
                  type="button"
                  disabled={!selected || taken || busy || expired}
                  onClick={() => choose(t)}
                  data-state={taken ? "dim" : "idle"}
                  className={`gz-option min-h-14 text-sm font-semibold sm:text-base ${shake === t ? "gz-shake" : ""} ${selected && !taken ? "border-[#f1c956]/50" : ""}`}
                >
                  {t}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-5 min-h-16" aria-live="polite">
        {note && (
          <div className={`gz-rise rounded-2xl px-4 py-3 text-sm ${note.correct ? "bg-[#2fbf71]/15" : "bg-[#ef4d5a]/15"}`}>
            <p className="font-bold">
              {note.correct ? "✓ Correct!" : `✗ "${note.word}" goes with: ${note.answer ?? ""}`}
            </p>
            {!note.correct && <p className="mt-1 text-white/80">{note.explanation}</p>}
          </div>
        )}
      </div>

      {allDone && (
        <div className="mt-4 flex justify-center">
          <button type="button" className="gz-btn gz-btn-gold min-w-48" onClick={onFinished} autoFocus>
            Continue
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Type the answer (fill in the blank, word formation)
// ---------------------------------------------------------------------------
export function TextQuestion({
  question,
  busy,
  shown,
  onSubmit,
}: {
  question: GzQuestion;
  busy: boolean;
  shown: Shown;
  onSubmit: (response: string[]) => void;
}) {
  const [value, setValue] = useState("");
  const locked = busy || shown !== null;
  const ready = value.trim().length > 0;
  return (
    <div>
      <div className="mb-2"><SkillTag skill={question.skill} /></div>
      <h2 className="text-xl leading-relaxed font-bold sm:text-2xl" dir="ltr">
        <WithBlanks text={question.prompt} />
      </h2>
      {question.payload.root && (
        <p className="mt-3 text-sm text-white/75" dir="ltr">
          Use the word: <strong className="rounded-md bg-white/10 px-2 py-0.5 text-[#ffd84d] uppercase">{question.payload.root}</strong>
        </p>
      )}
      <form
        className="mt-6 flex flex-col items-center gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready && !locked) onSubmit([value.trim()]);
        }}
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          disabled={locked}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={120}
          dir="ltr"
          aria-label="Your answer"
          placeholder="Type your answer…"
          data-state={shown ? (shown.correct ? "right" : "wrong") : "idle"}
          className={`gz-text-input w-full max-w-md ${shown && !shown.correct ? "gz-shake" : ""}`}
        />
        {shown && !shown.correct && shown.answer && (
          <p className="text-center text-sm text-white/70">
            The answer was <strong className="text-[#ffd84d]" dir="ltr">{shown.answer}</strong>
          </p>
        )}
        {!shown && (
          <button type="submit" className="gz-btn gz-btn-gold min-w-48" disabled={!ready || busy}>
            {busy ? "Checking…" : "Check answer"}
          </button>
        )}
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Sentence ordering: tap the parts in order to build the sentence
// ---------------------------------------------------------------------------
export function OrderQuestion({
  question,
  busy,
  shown,
  onSubmit,
}: {
  question: GzQuestion;
  busy: boolean;
  shown: Shown;
  onSubmit: (response: string[]) => void;
}) {
  const tokens = useMemo(() => question.payload.tokens ?? [], [question.payload.tokens]);
  // Indexes into tokens, in the order the student placed them (parts can repeat, so not by text).
  const [placed, setPlaced] = useState<number[]>([]);
  const locked = busy || shown !== null;
  const full = placed.length === tokens.length && tokens.length > 0;
  const sentence = placed.map((i) => tokens[i]).join(" ");

  return (
    <div>
      <div className="mb-2"><SkillTag skill={question.skill} /></div>
      <h2 className="text-xl leading-relaxed font-bold sm:text-2xl">{question.prompt}</h2>

      <div
        dir="ltr"
        aria-label="Your sentence"
        className={`gz-order-line mt-6 ${shown ? (shown.correct ? "gz-order-right" : "gz-order-wrong gz-shake") : ""}`}
      >
        {placed.length === 0 && <span className="text-sm text-white/45">Tap the words below in the right order.</span>}
        {placed.map((i, n) => (
          <button
            key={`${i}-${n}`}
            type="button"
            disabled={locked}
            onClick={() => setPlaced((p) => p.filter((_, k) => k !== n))}
            className="gz-chip gz-chip-placed"
            aria-label={`Remove ${tokens[i]}`}
          >
            {tokens[i]}
          </button>
        ))}
      </div>

      {shown && !shown.correct && shown.answer && (
        <p className="mt-3 text-center text-sm text-white/70">
          The sentence was <strong className="text-[#ffd84d]" dir="ltr">{shown.answer}</strong>
        </p>
      )}

      {!shown && (
        <>
          <div dir="ltr" className="mt-5 flex flex-wrap justify-center gap-2">
            {tokens.map((t, i) => (
              <button
                key={i}
                type="button"
                disabled={locked || placed.includes(i)}
                onClick={() => setPlaced((p) => [...p, i])}
                className="gz-chip"
              >
                {t}
              </button>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" className="gz-btn gz-btn-ghost" disabled={locked || placed.length === 0} onClick={() => setPlaced([])}>
              Start again
            </button>
            <button type="button" className="gz-btn gz-btn-gold min-w-48" disabled={!full || busy} onClick={() => onSubmit([sentence])}>
              {busy ? "Checking…" : "Check sentence"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
