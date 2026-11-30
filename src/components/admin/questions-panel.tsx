import type { Dictionary } from "@/i18n/dictionaries/fr";
import { deleteQuestion, moveQuestion } from "@/app/[locale]/admin/actions";
import type { QuestionWithKey } from "@/lib/quiz";
import { ConfirmButton } from "./confirm-button";
import { dangerBtn } from "./controls";
import { QuestionForm } from "./question-form";

function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted transition hover:border-navy-700 hover:text-navy-800 disabled:opacity-30";

/** The lesson's questions, grouped into "in the video" and "end-of-lesson quiz". */
export function QuestionsPanel({
  locale,
  lessonId,
  hasVideo,
  showVideoGroup,
  questions,
  dict,
}: {
  locale: string;
  lessonId: string;
  hasVideo: boolean;
  showVideoGroup: boolean;
  questions: QuestionWithKey[];
  dict: Dictionary;
}) {
  const t = dict.adminQuestions;
  const labels = { ...t, true: dict.quiz.true, false: dict.quiz.false };
  const groups = [
    ...(showVideoGroup ? [{ key: "video" as const, title: t.videoGroup, list: questions.filter((q) => q.placement === "video") }] : []),
    { key: "quiz" as const, title: t.quizGroup, list: questions.filter((q) => q.placement === "quiz") },
  ];

  function answerSummary(q: QuestionWithKey) {
    if (q.type === "true_false") return q.correct[0] === "true" ? dict.quiz.true : dict.quiz.false;
    if (q.type === "short") return q.correct.join(" / ");
    return q.options
      .filter((o) => q.correct.includes(o.id))
      .map((o) => o.text)
      .join(" · ");
  }

  return (
    <section className="questions-panel rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-6">
      <h2 className="text-lg font-semibold text-navy-900">{t.title}</h2>
      {showVideoGroup && <p className="mt-1 text-sm text-muted">{t.lead}</p>}

      {groups.map((g) => (
        <div key={g.key} className="mt-6" data-group={g.key}>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
            {g.title} <span className="font-normal">({g.list.length})</span>
          </h3>
          {g.list.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{t.none}</p>
          ) : (
            <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
              {g.list.map((q, i) => (
                <li key={q.id} className="question-row flex flex-wrap items-start gap-3 px-3 py-3">
                  <span className="mt-0.5 shrink-0 rounded-md bg-navy-50 px-2 py-0.5 font-mono text-xs font-semibold text-navy-800" dir="ltr">
                    {g.key === "video" ? clock(q.at_seconds ?? 0) : `#${i + 1}`}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-navy-900" dir="auto">
                      {q.prompt}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {t.types[q.type]} · {q.points} pt · <span className="text-teal-700" dir="auto">✓ {answerSummary(q)}</span>
                    </p>
                  </div>
                  <div className="contents">
                    <QuestionForm locale={locale} lessonId={lessonId} question={q} hasVideo={hasVideo} labels={labels} />
                  </div>
                  <div className="flex items-center gap-1">
                    {g.key === "quiz" &&
                      (["up", "down"] as const).map((direction) => (
                        <form key={direction} action={moveQuestion}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={q.id} />
                          <input type="hidden" name="direction" value={direction} />
                          <button
                            className={iconBtn}
                            disabled={direction === "up" ? i === 0 : i === g.list.length - 1}
                            aria-label={direction === "up" ? dict.adminCourses.moveUp : dict.adminCourses.moveDown}
                          >
                            <svg viewBox="0 0 20 20" className={`h-4 w-4 ${direction === "down" ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
                              <path d="M10 5l5 6H5l5-6z" />
                            </svg>
                          </button>
                        </form>
                      ))}
                    <form action={deleteQuestion}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={q.id} />
                      <ConfirmButton message={t.confirmDelete} className={dangerBtn}>
                        <span className="sr-only">{t.delete} </span>✕
                      </ConfirmButton>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      <div className="mt-6">
        <QuestionForm locale={locale} lessonId={lessonId} hasVideo={hasVideo} labels={labels} />
      </div>
    </section>
  );
}
