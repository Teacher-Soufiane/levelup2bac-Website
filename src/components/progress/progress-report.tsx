import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { subjectStyles } from "@/lib/courses";
import { dateTimeFormat, formatDuration, type LessonStatus, type getProgressReport } from "@/lib/quiz";

type Report = Awaited<ReturnType<typeof getProgressReport>>;

const statusStyle: Record<LessonStatus, string> = {
  completed: "bg-teal-50 text-teal-800 ring-teal-700/20",
  in_progress: "bg-gold-100 text-navy-900 ring-gold-400/40",
  not_started: "bg-paper-deep text-muted ring-line",
};

/** Big numbers at the top of a progress page. */
export function ProgressTotals({ report, locale, dict }: { report: Report; locale: Locale; dict: Dictionary }) {
  const t = dict.report;
  const { totals } = report;
  const pct = totals.lessons ? Math.round((totals.completed / totals.lessons) * 100) : 0;
  const tiles = [
    { label: t.lessonsDone, value: `${totals.completed}/${totals.lessons}`, sub: `${pct}%` },
    { label: t.watchTime, value: formatDuration(totals.watchedSeconds, locale) },
    { label: t.quizAvg, value: totals.quizAverage === null ? "–" : `${totals.quizAverage}%` },
    { label: t.lastSeen, value: totals.lastSeen ? dateTimeFormat(locale).format(new Date(totals.lastSeen)) : t.never, small: true },
  ];
  return (
    <div className="progress-totals grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-2xl border border-line bg-white p-4 shadow-card">
          <p className="text-xs font-medium uppercase tracking-wider text-muted">{tile.label}</p>
          <p className={`mt-1 font-display font-semibold text-navy-900 ${tile.small ? "text-base" : "text-2xl"}`} dir="auto">
            {tile.value}
            {tile.sub && <span className="ms-2 text-sm font-normal text-muted">{tile.sub}</span>}
          </p>
        </div>
      ))}
    </div>
  );
}

/** Per-subject tables of lessons with status, watch time and scores. */
export function ProgressSubjects({
  report,
  locale,
  dict,
  linkLessons,
}: {
  report: Report;
  locale: Locale;
  dict: Dictionary;
  linkLessons: boolean;
}) {
  const t = dict.progress;
  const statusLabel: Record<LessonStatus, string> = { completed: t.completed, in_progress: t.inProgress, not_started: t.notStarted };

  return (
    <div className="space-y-8">
      {report.subjects.map((s) => {
        const pct = Math.round((s.completed / s.lessons.length) * 100);
        return (
          <section key={s.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card" data-subject={s.id}>
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
              <span className={`h-3 w-3 rounded-full ${subjectStyles[s.color].bar}`} aria-hidden />
              <h2 className="text-lg font-semibold text-navy-900">{s.title}</h2>
              <span className="ms-auto text-sm text-muted">
                {s.completed}/{s.lessons.length} {t.lessonsDone}
              </span>
              <div className="h-2 basis-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label={s.title} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <div className={`h-full rounded-full ${subjectStyles[s.color].bar}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-2.5 text-start font-semibold">{t.lesson}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.status}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.time}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.videoAnswers}</th>
                    <th className="px-3 py-2.5 text-start font-semibold">{t.quizScore}</th>
                    <th className="px-5 py-2.5 text-start font-semibold">{t.lastActivity}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {s.lessons.map((l) => (
                    <tr key={l.id} data-lesson={l.id} data-status={l.status}>
                      <td className="px-5 py-3">
                        {linkLessons ? (
                          <Link href={`/${locale}/lessons/${l.id}`} className="font-medium text-navy-900 hover:underline">
                            {l.title}
                          </Link>
                        ) : (
                          <span className="font-medium text-navy-900">{l.title}</span>
                        )}
                        <span className="block text-xs text-muted">{l.unitTitle}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${statusStyle[l.status]}`}>{statusLabel[l.status]}</span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-muted">
                        {l.hasVideo ? (
                          <>
                            {formatDuration(l.watchedSeconds, locale)}
                            {l.durationSeconds ? (
                              <span className="text-xs"> / {formatDuration(l.durationSeconds, locale)}</span>
                            ) : null}
                          </>
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-muted" dir="ltr">
                        {l.video ? `${l.video.correct}/${l.video.total}` : "–"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3">
                        {l.quiz ? (
                          <span className="quiz-cell">
                            <strong className="text-navy-900" dir="ltr">
                              {l.quiz.bestScore}/{l.quiz.maxScore}
                            </strong>{" "}
                            <span className="text-xs text-muted">
                              ({dict.report.best}, {l.quiz.attempts} {dict.report.attempts})
                            </span>
                          </span>
                        ) : (
                          <span className="text-muted">–</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-xs text-muted">{l.lastSeen ? dateTimeFormat(locale).format(new Date(l.lastSeen)) : "–"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </div>
  );
}
