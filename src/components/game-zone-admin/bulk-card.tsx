"use client";

import { LEVELS, LEVEL_LABEL, QTYPES, QTYPE_INFO, emptyForm, type Level, type QType, type QuestionForm } from "@/lib/game-zone/admin";
import type { BulkItem, ParseNote } from "@/lib/game-zone/bulk";
import { btn, input } from "./styles";

export type CardProblem = { text: string; blocking: boolean };

const small = "mb-1 block text-xs font-semibold text-navy-900";
const list = (s: string) =>
  s
    .split(/\s*[|;]\s*/)
    .map((x) => x.trim())
    .filter(Boolean);

/** One question of the bulk creator, editable in place. */
export function BulkCard({
  item,
  index,
  count,
  problems,
  onChange,
  onRemove,
  onMove,
  onDismissNotes,
}: {
  item: BulkItem;
  index: number;
  count: number;
  problems: CardProblem[];
  onChange: (form: QuestionForm, touched: ParseNote["field"][]) => void;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  onDismissNotes: () => void;
}) {
  const f = item.form;
  const fields = new Set(QTYPE_INFO[f.qtype].fields);
  const set = (patch: Partial<QuestionForm>, touched: ParseNote["field"][] = []) => onChange({ ...f, ...patch }, touched);
  const blocking = problems.filter((p) => p.blocking);
  const usesOptions = fields.has("options") && (f.options.some((o) => o.trim()) || !fields.has("answers"));
  const id = `bulk-${item.uid}`;

  const changeType = (t: QType) => {
    const base = emptyForm(t, f.unit);
    set(
      {
        qtype: t,
        relation: t === "synonym_antonym" ? (f.relation === "antonym" ? "antonym" : "synonym") : t === "matching" ? "definition" : "",
        options: QTYPE_INFO[t].fields.includes("options") ? (f.options.some((o) => o.trim()) ? f.options : base.options) : [],
        correct: QTYPE_INFO[t].fields.includes("options") ? f.correct : null,
        skill: null,
        // Board stages take only matching types: drop stages the new type cannot use.
        placements: [],
      },
      ["type", "correct", "options"],
    );
  };

  return (
    <article
      aria-labelledby={`${id}-h`}
      className={`rounded-2xl border bg-white p-4 shadow-sm sm:p-5 ${blocking.length ? "border-crimson-600/40" : problems.length ? "border-gold-300" : "border-teal-200"}`}
    >
      <header className="mb-3 flex flex-wrap items-center gap-2">
        <h3 id={`${id}-h`} className="font-display text-lg font-semibold text-navy-900">
          {index + 1}.
        </h3>
        <span className="text-xs text-muted">{item.origin}</span>
        <StatusBadge problems={problems} />
        <span className="flex-1" />
        <button type="button" className={btn.ghost} aria-label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
          ↑
        </button>
        <button type="button" className={btn.ghost} aria-label="Move down" disabled={index === count - 1} onClick={() => onMove(1)}>
          ↓
        </button>
        <button type="button" className={`${btn.ghost} text-crimson-700`} onClick={onRemove}>
          Remove
        </button>
      </header>

      {problems.length > 0 && (
        <ul className="mb-3 grid gap-1 rounded-xl bg-navy-50/70 px-3 py-2 text-sm">
          {problems.map((p, i) => (
            <li key={i} className={`flex gap-2 ${p.blocking ? "text-crimson-700" : "text-amber-800"}`}>
              <span aria-hidden>{p.blocking ? "✕" : "⚠"}</span>
              <span>{p.text}</span>
            </li>
          ))}
          {item.notes.length > 0 && (
            <li>
              <button type="button" className="text-xs font-semibold text-[#2449c4] underline" onClick={onDismissNotes}>
                I checked the notes from reading the text: hide them
              </button>
            </li>
          )}
        </ul>
      )}

      <div className="grid gap-3 sm:grid-cols-[1fr_10rem_9rem]">
        <div>
          <label className={small} htmlFor={`${id}-type`}>
            Type
          </label>
          <select id={`${id}-type`} className={input} value={f.qtype} onChange={(e) => changeType(e.target.value as QType)}>
            {QTYPES.map((t) => (
              <option key={t} value={t}>
                {QTYPE_INFO[t].label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={small} htmlFor={`${id}-lvl`}>
            Difficulty
          </label>
          <select id={`${id}-lvl`} className={input} value={f.difficulty} onChange={(e) => set({ difficulty: e.target.value as Level })}>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {LEVEL_LABEL[l]}
              </option>
            ))}
          </select>
        </div>
        <div className="text-xs text-muted sm:pt-6">Unit {f.unit} · {f.placements.length ? `${f.placements.length} stage${f.placements.length === 1 ? "" : "s"}` : "no stage"}</div>
      </div>

      <div className="mt-3 grid gap-3">
        {f.qtype === "guess_word" ? (
          <Field id={`${id}-clue`} label="Clue (the definition)" value={f.clue} onChange={(v) => set({ clue: v }, ["text"])} />
        ) : f.qtype === "sentence_order" ? (
          <>
            <Field
              id={`${id}-tokens`}
              label="Sentence, in the right order, parts separated by /"
              value={f.tokens.filter(Boolean).join(" / ")}
              onChange={(v) => set({ tokens: v.includes("/") ? v.split("/").map((x) => x.trim()) : v.split(/\s+/) }, ["text"])}
            />
            <Field id={`${id}-prompt`} label="Instruction (optional)" value={f.prompt} onChange={(v) => set({ prompt: v }, ["text"])} />
          </>
        ) : (
          <Field
            id={`${id}-prompt`}
            label={f.qtype === "matching" || f.qtype === "synonym_antonym" ? "Word" : f.qtype === "true_false" ? "Statement" : "Question"}
            value={f.prompt}
            onChange={(v) => set({ prompt: v }, ["text"])}
            area
          />
        )}

        {f.qtype === "true_false" && (
          <fieldset>
            <legend className={small}>Correct answer</legend>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <label key={String(v)} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-sm ${f.truth === v ? "border-[#2f5bea] bg-[#eef2ff]" : "border-navy-100"}`}>
                  <input type="radio" name={`${id}-truth`} className="accent-[#2f5bea]" checked={f.truth === v} onChange={() => set({ truth: v }, ["correct"])} />
                  {v ? "True" : "False"}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {(f.qtype === "matching" || f.qtype === "synonym_antonym") && (
          <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
            {f.qtype === "synonym_antonym" ? (
              <div>
                <label className={small} htmlFor={`${id}-rel`}>
                  Relation
                </label>
                <select id={`${id}-rel`} className={input} value={f.relation} onChange={(e) => set({ relation: e.target.value as QuestionForm["relation"] }, ["correct"])}>
                  <option value="synonym">Synonym</option>
                  <option value="antonym">Antonym</option>
                </select>
              </div>
            ) : (
              <span className="hidden sm:block" />
            )}
            <Field id={`${id}-pair`} label={f.qtype === "matching" ? "Its definition (the match)" : f.relation === "antonym" ? "Antonym" : "Synonym"} value={f.pair} onChange={(v) => set({ pair: v }, ["correct"])} />
          </div>
        )}

        {usesOptions && (
          <fieldset>
            <legend className={small}>Answer options · tick the correct one</legend>
            <div className="grid gap-2">
              {f.options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`${id}-correct`}
                    aria-label={`Option ${String.fromCharCode(65 + i)} is correct`}
                    className="size-4 accent-[#2fbf71]"
                    checked={f.correct === i}
                    onChange={() => set({ correct: i }, ["correct"])}
                  />
                  <span className="w-5 text-sm font-bold text-muted">{String.fromCharCode(65 + i)}</span>
                  <input
                    className={`${input} flex-1`}
                    value={o}
                    dir="ltr"
                    aria-label={`Option ${String.fromCharCode(65 + i)}`}
                    onChange={(e) => set({ options: f.options.map((x, k) => (k === i ? e.target.value : x)) }, ["options"])}
                  />
                  <button
                    type="button"
                    className={btn.ghost}
                    aria-label={`Remove option ${String.fromCharCode(65 + i)}`}
                    disabled={f.options.length <= 2}
                    onClick={() =>
                      set(
                        {
                          options: f.options.filter((_, k) => k !== i),
                          correct: f.correct === null || f.correct === i ? null : f.correct > i ? f.correct - 1 : f.correct,
                        },
                        ["options", "correct"],
                      )
                    }
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
            {f.options.length < 6 && (
              <button type="button" className={`${btn.ghost} mt-1`} onClick={() => set({ options: [...f.options, ""] }, ["options"])}>
                + Add an option
              </button>
            )}
            {fields.has("answers") && (
              <button type="button" className={`${btn.ghost} mt-1`} onClick={() => set({ options: [], correct: null }, ["options", "correct"])}>
                Students type the answer instead
              </button>
            )}
          </fieldset>
        )}

        {fields.has("answers") && !usesOptions && f.qtype !== "sentence_order" && (
          <div>
            <Field
              id={`${id}-answers`}
              label={f.qtype === "guess_word" ? "The word, then other accepted spellings (separated by |)" : "Correct answer, then other accepted answers (separated by |)"}
              value={f.answers.filter(Boolean).join(" | ")}
              onChange={(v) => set({ answers: list(v) }, ["correct"])}
            />
            {fields.has("options") && (
              <button type="button" className={`${btn.ghost} mt-1`} onClick={() => set({ options: ["", "", ""], correct: null }, ["options", "correct"])}>
                Give choices instead
              </button>
            )}
          </div>
        )}
        {f.qtype === "sentence_order" && (
          <Field id={`${id}-also`} label="Other correct orders (optional, separated by |)" value={f.answers.filter(Boolean).join(" | ")} onChange={(v) => set({ answers: list(v) })} />
        )}
        {fields.has("root") && <Field id={`${id}-root`} label="Root word (optional)" value={f.root} onChange={(v) => set({ root: v })} />}
        {fields.has("mask") && <Field id={`${id}-mask`} label="Letters shown, _ for hidden (optional)" value={f.mask} onChange={(v) => set({ mask: v })} />}

        <Field id={`${id}-expl`} label="Explanation (shown after answering; needed to publish)" value={f.explanation} onChange={(v) => set({ explanation: v })} area />
        <Field id={`${id}-ex`} label="Example sentence (optional)" value={f.media?.example ?? ""} onChange={(v) => set({ media: { ...f.media, example: v } })} />
      </div>
    </article>
  );
}

function Field({ id, label, value, onChange, area = false }: { id: string; label: string; value: string; onChange: (v: string) => void; area?: boolean }) {
  return (
    <div>
      <label className={small} htmlFor={id}>
        {label}
      </label>
      {area ? (
        <textarea id={id} className={`${input} min-h-11`} rows={2} value={value} dir="ltr" onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className={input} value={value} dir="ltr" onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

export function StatusBadge({ problems }: { problems: CardProblem[] }) {
  const blocking = problems.filter((p) => p.blocking);
  if (blocking.length) return <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 text-xs font-semibold text-crimson-700 ring-1 ring-crimson-600/30">✕ Needs fixing</span>;
  if (problems.length) return <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-gold-300">⚠ Check</span>;
  return <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200">✓ Valid</span>;
}
