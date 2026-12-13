"use client";

import { useMemo, useState } from "react";
import "@/components/game-zone/game-zone.css";
import { ChoiceQuestion, LettersQuestion, MatchBoard, OrderQuestion, QuestionMedia, TextQuestion } from "@/components/game-zone/questions";
import { QTYPE_INFO, type QuestionForm } from "@/lib/game-zone/admin";
import type { GzAnswerResult, GzQuestion, GzRound } from "@/lib/game-zone/types";

const norm = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[\s.!?;,:]+$/, "");

/** Same idea as the server's mask: first letter, then every third letter shown. */
function autoMask(word: string) {
  return [...word.toLowerCase()].map((c, i) => (i === 0 || i % 3 === 0 || !/[a-z]/.test(c) ? c : "_")).join("");
}

function shuffled<T>(xs: T[]): T[] {
  if (xs.length < 2) return xs;
  // Deterministic rotation so the preview never shows the right order (like the game).
  return [...xs.slice(1), xs[0]].reverse();
}

type Built = { question: GzQuestion; key: string[]; display: string };

/** Turns the editor's form into what a student would be served, and the key to grade it. */
export function buildPreview(f: QuestionForm): Built | null {
  const info = QTYPE_INFO[f.qtype];
  const opts = f.options.map((o) => o.trim()).filter(Boolean);
  const answers = f.answers.map((a) => a.trim()).filter(Boolean);
  const base = { id: "preview", skill: f.skill || f.qtype, qtype: f.qtype, answered: false, correct: false, solved: null };
  const useOptions = info.fields.includes("options") && opts.length > 0;

  if (f.qtype === "true_false") {
    return {
      question: { ...base, kind: "choice", prompt: f.prompt, payload: { options: [{ id: "t", text: "True" }, { id: "f", text: "False" }] } },
      key: [f.truth === false ? "f" : "t"],
      display: f.truth === false ? "False" : "True",
    };
  }
  if (f.qtype === "matching" || f.qtype === "synonym_antonym") {
    return { question: { ...base, kind: "match", skill: f.relation || "definition", prompt: f.prompt, payload: {} }, key: [f.pair], display: f.pair };
  }
  if (f.qtype === "guess_word") {
    const word = (answers[0] ?? "").toLowerCase();
    const mask = (f.mask.trim() || autoMask(word)).toLowerCase();
    return {
      question: { ...base, kind: "letters", prompt: f.prompt || "Guess the word from its definition.", payload: { clue: f.clue, mask } },
      key: answers,
      display: word,
    };
  }
  if (f.qtype === "sentence_order") {
    const tokens = f.tokens.map((t) => t.trim()).filter(Boolean);
    const sentence = tokens.join(" ");
    return {
      question: { ...base, kind: "order", prompt: f.prompt || "Put the words in the right order.", payload: { tokens: shuffled(tokens) } },
      key: [sentence, ...answers],
      display: sentence,
    };
  }
  if (useOptions) {
    const options = opts.map((text, i) => ({ id: String.fromCharCode(97 + i), text }));
    const right = f.correct !== null && f.correct >= 0 ? options[Math.min(f.correct, options.length - 1)] : null;
    return {
      question: { ...base, kind: "choice", prompt: f.prompt, payload: { options, ...(f.root ? { root: f.root } : {}) } },
      key: right ? [right.id] : [],
      display: right?.text ?? "",
    };
  }
  if (f.qtype === "fill_blank" || f.qtype === "word_formation") {
    return {
      question: { ...base, kind: "text", prompt: f.prompt, payload: f.root ? { root: f.root } : {} },
      key: answers,
      display: answers[0] ?? "",
    };
  }
  return null;
}

function fakeResult(correct: boolean, answer: string, explanation: string): GzAnswerResult {
  const zero = { correct: 0, speed: 0, combo: 0, stage: 0, game: 0, total: 0 };
  return {
    correct,
    answer,
    explanation,
    points: 0,
    fast: false,
    combo_hit: false,
    xp: zero,
    stage_complete: false,
    completed_stage: null,
    game_complete: false,
    new_badges: [],
    session: null as unknown as GzAnswerResult["session"],
  };
}

/**
 * The question exactly as a student sees it in the game, playable. Answers are
 * checked here, in the browser, only for the preview; the real game checks them
 * on the server.
 */
export function QuestionPreview({ form }: { form: QuestionForm }) {
  const built = useMemo(() => buildPreview(form), [form]);
  const [shown, setShown] = useState<{ correct: boolean; answer: string | null } | null>(null);
  const [round, setRound] = useState(0);
  const sig = JSON.stringify(built);
  const [lastSig, setLastSig] = useState(sig);
  if (sig !== lastSig) {
    // The question changed in the editor: start the preview again.
    setLastSig(sig);
    setShown(null);
    setRound((r) => r + 1);
  }

  if (!built || (!built.question.prompt && built.question.kind !== "letters" && built.question.kind !== "order")) {
    return <p className="p-6 text-center text-sm text-white/60">Fill in the question to see the preview.</p>;
  }
  const { question, key, display } = built;
  const grade = (resp: string) =>
    question.kind === "choice" ? key[0] === resp : key.some((k) => k && norm(k) === norm(resp));
  const submit = (response: string[]) => setShown({ correct: grade(response[0] ?? ""), answer: display });
  const props = { question, busy: false, shown, onSubmit: submit };

  return (
    <div key={round} className="p-5 sm:p-6">
      {question.kind === "match" ? (
        (form.media?.image || form.media?.audio) && <p className="mb-3 text-xs text-white/60">Matching boards do not show pictures or sounds.</p>
      ) : (
        <QuestionMedia media={{ image: form.media?.image ?? undefined, audio: form.media?.audio ?? undefined }} />
      )}
      {question.kind === "choice" && <ChoiceQuestion {...props} />}
      {question.kind === "letters" && <LettersQuestion {...props} />}
      {question.kind === "text" && <TextQuestion {...props} />}
      {question.kind === "order" && <OrderQuestion {...props} />}
      {question.kind === "match" && (
        <MatchBoard
          round={{ round: 1, stage: 1, time_limit: 60, questions: [question], targets: [display || "(partner)"] } as GzRound}
          expired={false}
          onAnswer={async (_id, target) => fakeResult(norm(target) === norm(display), display, form.explanation)}
          onFinished={() => {}}
        />
      )}
      {shown && (
        <div className={`mt-5 rounded-xl px-4 py-3 text-sm ${shown.correct ? "bg-[#2fbf71]/20" : "bg-[#ef4d5a]/20"}`}>
          <p className="font-bold">{shown.correct ? "✓ Correct!" : "✗ Not quite."}</p>
          {!shown.correct && display && (
            <p className="mt-1 text-white/80">
              Correct answer: <strong className="text-[#ffd84d]">{display}</strong>
            </p>
          )}
          {form.explanation && <p className="mt-1 text-white/80">{form.explanation}</p>}
          {form.media?.example?.trim() && (
            <p className="mt-1 text-white/80">
              <span className="font-bold text-[#ffd84d]">Example: </span>
              <em>{form.media.example.trim()}</em>
            </p>
          )}
          <button type="button" className="gz-btn gz-btn-ghost mt-3 text-sm" onClick={() => { setShown(null); setRound((r) => r + 1); }}>
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
