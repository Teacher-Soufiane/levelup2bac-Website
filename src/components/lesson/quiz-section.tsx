"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { submitQuiz, type QuizResult } from "@/app/[locale]/lessons/actions";
import { QuestionInput, type QuestionView } from "./question-input";

type Props = {
  lessonId: string;
  questions: QuestionView[];
  attempts: number;
  best: { score: number; max_score: number } | null;
  completed: boolean;
  labels: Dictionary["quiz"];
  /** Exams can be submitted once: no retry, and closed after the first try. */
  exam?: { once: string; done: string };
};

/**
 * End-of-lesson quiz. Graded on the server; the student sees their score and,
 * per question, whether they were right plus the teacher's explanation. The
 * right answers aren't revealed, so a retry still means something.
 */
export function QuizSection({
  lessonId,
  questions,
  attempts: initialAttempts,
  best: initialBest,
  completed,
  labels,
  exam,
}: Props) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [result, setResult] = useState<Exclude<
    QuizResult,
    { error: true }
  > | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [best, setBest] = useState(initialBest);

  const total = questions.reduce((n, q) => n + q.points, 0);
  const byId = new Map(result?.results.map((r) => [r.id, r]) ?? []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const missing = questions.some(
      (q) => !(answers[q.id] ?? []).some((v) => v.trim() !== ""),
    );
    if (missing) {
      setError(labels.unanswered);
      return;
    }
    setError(null);
    setSending(true);
    const res = await submitQuiz(lessonId, answers);
    setSending(false);
    if ("error" in res) {
      setError(labels.error);
      return;
    }
    setResult(res);
    setAttempts((n) => n + 1);
    if (
      !best ||
      res.score / Math.max(res.max_score, 1) >
        best.score / Math.max(best.max_score, 1)
    ) {
      setBest({ score: res.score, max_score: res.max_score });
    }
    if (!completed) router.refresh();
    document
      .getElementById("quiz")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function retry() {
    setAnswers({});
    setResult(null);
    setError(null);
  }

  const pct = result
    ? Math.round((result.score / Math.max(result.max_score, 1)) * 100)
    : 0;
  const examClosed = Boolean(exam) && initialAttempts > 0 && !result;

  return (
    <section
      id="quiz"
      className="scroll-mt-24 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-navy-900">
            {labels.quizTitle}
          </h2>
          <p className="mt-1 text-sm text-muted">{labels.quizLead}</p>
        </div>
        {best && (
          <p className="quiz-best rounded-full bg-gold-100 px-3 py-1 text-sm text-navy-900">
            {exam ? labels.yourScore : labels.bestScore}:{" "}
            <strong dir="ltr">
              {best.score}/{best.max_score}
            </strong>{" "}
            · {attempts} {labels.attempts}
          </p>
        )}
      </div>

      {result && (
        <div
          role="status"
          className={`quiz-score mt-5 flex items-center gap-4 rounded-2xl px-5 py-4 ${pct >= 50 ? "bg-teal-50 text-teal-800" : "bg-crimson-50 text-crimson-700"}`}
        >
          <span className="font-display text-4xl font-semibold" dir="ltr">
            {result.score}/{result.max_score}
          </span>
          <span className="text-sm">
            {labels.yourScore} · {pct}%
          </span>
          {!exam && (
            <button
              onClick={retry}
              className="ms-auto rounded-full border border-current px-4 py-2 text-sm font-semibold transition hover:bg-white"
            >
              {labels.retry}
            </button>
          )}
        </div>
      )}

      {exam && !result && !examClosed && (
        <p className="exam-once mt-4 rounded-xl bg-gold-100 px-4 py-3 text-sm font-medium text-navy-900">
          {exam.once}
        </p>
      )}
      {examClosed ? (
        <p className="exam-done mt-5 rounded-xl border border-line bg-paper px-4 py-6 text-center font-medium text-navy-900">
          {exam?.done}
        </p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-6">
          <ol className="space-y-6">
            {questions.map((q, i) => {
              const r = byId.get(q.id);
              return (
                <li
                  key={q.id}
                  data-question={q.id}
                  className={`rounded-2xl border p-4 sm:p-5 ${r ? (r.correct ? "border-teal-600/40 bg-teal-50/40" : "border-crimson-600/30 bg-crimson-50/40") : "border-line"}`}
                >
                  <p className="flex items-start gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-navy-800 text-xs font-semibold text-white">
                      {i + 1}
                    </span>
                    <span
                      className="min-w-0 flex-1 font-medium text-navy-900"
                      dir="auto"
                    >
                      {q.prompt}
                    </span>
                    <span className="shrink-0 text-xs text-muted" dir="ltr">
                      {q.points} pt{q.points > 1 ? "s" : ""}
                    </span>
                  </p>
                  <div className="mt-3">
                    <QuestionInput
                      question={q}
                      value={answers[q.id] ?? []}
                      onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))}
                      disabled={Boolean(result) || sending}
                      labels={labels}
                    />
                  </div>
                  {r && (
                    <div
                      className={`quiz-feedback mt-3 text-sm ${r.correct ? "text-teal-800" : "text-crimson-700"}`}
                    >
                      <p className="font-semibold">
                        {r.correct ? labels.correct : labels.incorrect}
                      </p>
                      {r.explanation && (
                        <p className="mt-1 text-ink" dir="auto">
                          {r.explanation}
                        </p>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {error && (
            <p role="alert" className="quiz-error text-sm text-crimson-700">
              {error}
            </p>
          )}
          {!result && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted" dir="ltr">
                {questions.length} · {total} pts
              </span>
              <button
                disabled={sending}
                className="rounded-full bg-crimson-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-crimson-700 disabled:opacity-60"
              >
                {sending ? labels.sending : labels.submitQuiz}
              </button>
            </div>
          )}
        </form>
      )}
    </section>
  );
}
