"use client";

import type { Choice, QuestionType } from "@/lib/quiz";

export type QuestionView = {
  id: string;
  type: QuestionType;
  prompt: string;
  options: Choice[];
  points: number;
};

export type QuestionLabels = {
  true: string;
  false: string;
  shortPlaceholder: string;
  pickAll: string;
};

/**
 * The answer area of one question: radio buttons, checkboxes, true/false or a
 * text box. The value is always a list of strings, the shape the database grades.
 */
export function QuestionInput({
  question,
  value,
  onChange,
  disabled,
  labels,
  tone = "light",
}: {
  question: QuestionView;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  labels: QuestionLabels;
  tone?: "light" | "dark";
}) {
  const name = `q-${question.id}`;
  const choice = (selected: boolean) =>
    `flex cursor-pointer items-start gap-3 rounded-xl border px-3.5 py-2.5 text-start transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-navy-100 ${
      selected ? "border-navy-700 bg-navy-50 text-navy-900" : "border-line bg-white text-ink hover:border-navy-700"
    } ${disabled ? "cursor-default opacity-80" : ""}`;

  if (question.type === "short") {
    return (
      <input
        name={name}
        value={value[0] ?? ""}
        onChange={(e) => onChange([e.target.value])}
        disabled={disabled}
        maxLength={500}
        dir="auto"
        autoComplete="off"
        placeholder={labels.shortPlaceholder}
        aria-label={labels.shortPlaceholder}
        className="block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-navy-700 focus:ring-4 focus:ring-navy-100"
      />
    );
  }

  const options: Choice[] =
    question.type === "true_false"
      ? [
          { id: "true", text: labels.true },
          { id: "false", text: labels.false },
        ]
      : question.options;
  const multiple = question.type === "multiple";

  return (
    <fieldset className="space-y-2" disabled={disabled}>
      <legend className="sr-only">{question.prompt}</legend>
      {multiple && <p className={`text-xs ${tone === "dark" ? "text-white/70" : "text-muted"}`}>{labels.pickAll}</p>}
      <div className={question.type === "true_false" ? "grid grid-cols-2 gap-2" : "space-y-2"}>
        {options.map((o) => {
          const selected = value.includes(o.id);
          return (
            <label key={o.id} className={choice(selected)}>
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={o.id}
                checked={selected}
                onChange={(e) =>
                  onChange(
                    multiple
                      ? e.target.checked
                        ? [...value, o.id]
                        : value.filter((v) => v !== o.id)
                      : [o.id],
                  )
                }
                className="mt-1 h-4 w-4 shrink-0 accent-navy-800"
              />
              <span dir="auto" className="min-w-0 flex-1">
                {o.text}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/** Human-readable correct answer for feedback after a video question. */
export function describeAnswer(question: QuestionView, answer: string[], labels: QuestionLabels) {
  if (question.type === "short") return answer[0] ?? "";
  if (question.type === "true_false") return answer[0] === "true" ? labels.true : labels.false;
  return question.options
    .filter((o) => answer.includes(o.id))
    .map((o) => o.text)
    .join(" · ");
}
