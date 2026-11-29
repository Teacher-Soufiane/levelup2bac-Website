"use client";

import { startTransition, useActionState, useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { saveQuestion, type AdminFormState } from "@/app/[locale]/admin/actions";
import type { QuestionType, QuestionWithKey } from "@/lib/quiz";
import { ghostBtn, inputClass, primaryBtn } from "./controls";

type Option = { id: string; text: string; correct: boolean };
type QuestionLabels = Dictionary["adminQuestions"] & { true: string; false: string };
const LETTERS = "abcdefghij".split("");

function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
}

function initialOptions(q?: QuestionWithKey): Option[] {
  if (q && (q.type === "single" || q.type === "multiple")) {
    return q.options.map((o) => ({ id: o.id, text: o.text, correct: q.correct.includes(o.id) }));
  }
  return [
    { id: "a", text: "", correct: false },
    { id: "b", text: "", correct: false },
  ];
}

/**
 * Add or edit one question. Shows a button until opened; after a successful
 * save it closes (and an "add" form starts empty next time).
 */
export function QuestionForm({
  locale,
  lessonId,
  question,
  hasVideo,
  labels,
}: {
  locale: string;
  lessonId: string;
  question?: QuestionWithKey;
  hasVideo: boolean;
  labels: QuestionLabels;
}) {
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState(0);

  if (!open) {
    return question ? (
      <button type="button" onClick={() => setOpen(true)} className="edit-question rounded-full px-3 py-1.5 text-sm font-medium text-navy-800 hover:bg-navy-50">
        {labels.edit}
      </button>
    ) : (
      <button type="button" onClick={() => setOpen(true)} className={`${primaryBtn} add-question`}>
        + {labels.add}
      </button>
    );
  }
  return (
    <Fields
      key={version}
      locale={locale}
      lessonId={lessonId}
      question={question}
      hasVideo={hasVideo}
      labels={labels}
      onClose={() => {
        setOpen(false);
        setVersion((v) => v + 1);
      }}
    />
  );
}

function Fields({
  locale,
  lessonId,
  question,
  hasVideo,
  labels,
  onClose,
}: {
  locale: string;
  lessonId: string;
  question?: QuestionWithKey;
  hasVideo: boolean;
  labels: QuestionLabels;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(saveQuestion, {});
  const [placement, setPlacement] = useState<"video" | "quiz">(question?.placement ?? (hasVideo ? "video" : "quiz"));
  const [type, setType] = useState<QuestionType>(question?.type ?? "single");
  const [options, setOptions] = useState<Option[]>(() => initialOptions(question));

  useEffect(() => {
    if (state.saved) onClose();
  }, [state, onClose]);

  const label = "mb-1.5 block text-sm font-medium text-navy-900";
  const choiceType = type === "single" || type === "multiple";

  function setCorrect(id: string, checked: boolean) {
    setOptions((list) => list.map((o) => (o.id === id ? { ...o, correct: checked } : type === "single" && checked ? { ...o, correct: false } : o)));
  }

  return (
    <form
      className="question-form order-last w-full basis-full space-y-4 rounded-2xl border border-navy-700/30 bg-paper p-4 sm:p-5"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="lesson_id" value={lessonId} />
      {question && <input type="hidden" name="id" value={question.id} />}

      <fieldset disabled={pending} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block">
            <span className={label}>{labels.placement}</span>
            <select name="placement" value={placement} onChange={(e) => setPlacement(e.target.value as "video" | "quiz")} className={inputClass}>
              <option value="video" disabled={!hasVideo && question?.placement !== "video"}>
                {labels.placementVideo}
              </option>
              <option value="quiz">{labels.placementQuiz}</option>
            </select>
          </label>
          {placement === "video" && (
            <label className="block">
              <span className={label}>{labels.time}</span>
              <input
                name="time"
                required
                defaultValue={question?.at_seconds != null ? clock(question.at_seconds) : ""}
                placeholder="1:30"
                inputMode="numeric"
                dir="ltr"
                className={`${inputClass} font-mono`}
              />
            </label>
          )}
          <label className="block">
            <span className={label}>{labels.type}</span>
            <select
              name="type"
              value={type}
              onChange={(e) => {
                const next = e.target.value as QuestionType;
                setType(next);
                if (next === "single") {
                  // Keep only the first ticked choice.
                  let seen = false;
                  setOptions((list) => list.map((o) => (o.correct && !seen ? ((seen = true), o) : { ...o, correct: false })));
                }
              }}
              className={inputClass}
            >
              {(["single", "multiple", "true_false", "short"] as const).map((t) => (
                <option key={t} value={t}>
                  {labels.types[t]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block">
          <span className={label}>{labels.prompt}</span>
          <textarea name="prompt" required rows={2} maxLength={2000} defaultValue={question?.prompt ?? ""} dir="auto" className={inputClass} />
        </label>

        {choiceType && (
          <div>
            <span className={label}>{labels.options}</span>
            <ul className="space-y-2">
              {options.map((o, i) => (
                <li key={o.id} className="flex items-center gap-2">
                  <input type="hidden" name="option_id" value={o.id} />
                  <input
                    type={type === "single" ? "radio" : "checkbox"}
                    name="correct"
                    value={o.id}
                    checked={o.correct}
                    onChange={(e) => setCorrect(o.id, e.target.checked)}
                    aria-label={`${labels.options} ${i + 1}`}
                    className="h-5 w-5 shrink-0 accent-teal-700"
                  />
                  <input
                    name="option_text"
                    value={o.text}
                    onChange={(e) => setOptions((list) => list.map((x) => (x.id === o.id ? { ...x, text: e.target.value } : x)))}
                    maxLength={500}
                    dir="auto"
                    className={inputClass}
                  />
                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setOptions((list) => list.filter((x) => x.id !== o.id))}
                      className="h-9 w-9 shrink-0 rounded-lg text-crimson-700 hover:bg-crimson-50"
                      aria-label={labels.delete}
                    >
                      ✕
                    </button>
                  )}
                </li>
              ))}
            </ul>
            {options.length < 10 && (
              <button
                type="button"
                onClick={() =>
                  setOptions((list) => [...list, { id: LETTERS.find((l) => !list.some((o) => o.id === l)) ?? `o${list.length}`, text: "", correct: false }])
                }
                className="add-option mt-2 text-sm font-medium text-navy-800 hover:underline"
              >
                {labels.addOption}
              </button>
            )}
          </div>
        )}

        {type === "true_false" && (
          <fieldset>
            <legend className={label}>{labels.correctTf}</legend>
            <div className="flex gap-3">
              {(["true", "false"] as const).map((v) => (
                <label key={v} className="flex items-center gap-2 rounded-xl border border-line bg-white px-4 py-2">
                  <input type="radio" name="tf" value={v} defaultChecked={(question?.correct[0] ?? "true") === v} className="accent-teal-700" />
                  {labels[v]}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {type === "short" && (
          <label className="block">
            <span className={label}>{labels.accepted}</span>
            <textarea
              name="accepted"
              rows={3}
              defaultValue={question?.type === "short" ? question.correct.join("\n") : ""}
              dir="auto"
              className={inputClass}
            />
          </label>
        )}

        <div className="grid gap-4 sm:grid-cols-[1fr_7rem]">
          <label className="block">
            <span className={label}>{labels.explanation}</span>
            <textarea name="explanation" rows={2} maxLength={2000} defaultValue={question?.explanation ?? ""} dir="auto" className={inputClass} />
          </label>
          <label className="block">
            <span className={label}>{labels.points}</span>
            <input name="points" type="number" min={1} max={100} defaultValue={question?.points ?? 1} className={inputClass} />
          </label>
        </div>
      </fieldset>

      {state.error && (
        <p role="alert" className="form-error text-sm text-crimson-700">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={primaryBtn} disabled={pending}>
          {labels.save}
        </button>
        <button type="button" onClick={onClose} className={ghostBtn}>
          {labels.cancel}
        </button>
      </div>
    </form>
  );
}
