import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { LessonStatus } from "@/lib/quiz";
import type { UnitWithLessons } from "@/lib/courses";
import { formatClock } from "@/lib/activities";
import { LockGlyph, OutlineIcon } from "@/components/activity-icon";
import type { PlayerOptions } from "@/lib/course-settings";

/** The course path shown beside an activity: units, activities, ticks and overall progress. */
export function PlayerOutline({
  locale,
  subject,
  units,
  statuses,
  currentId,
  options,
  locks,
  dict,
}: {
  locale: Locale;
  subject: { id: string; title: string };
  units: UnitWithLessons[];
  statuses: Map<string, LessonStatus>;
  currentId: string;
  options: PlayerOptions;
  /** Activities the student can't open yet. */
  locks: Map<string, unknown>;
  dict: Dictionary;
}) {
  const all = units.flatMap((u) => u.lessons);
  const done = all.filter((l) => statuses.get(l.id) === "completed").length;
  const pct = all.length ? Math.round((done / all.length) * 100) : 0;

  return (
    <>
      {(options.back !== "none" || options.showTitle || options.showProgress) && (
        <div className="border-b border-line px-5 pb-4 pt-4">
          {options.back !== "none" && (
            <Link href={options.back === "dashboard" ? `/${locale}/dashboard` : `/${locale}/courses/${subject.id}`} className="outline-back mb-3 inline-block text-sm text-muted hover:text-navy-800">
              <span aria-hidden className="inline-block rtl:rotate-180">←</span> {options.back === "dashboard" ? dict.courses.back : dict.courses.player.backToCourse}
            </Link>
          )}
          {options.showTitle && (
            <p className="outline-title font-display text-xl font-semibold text-navy-900" dir="auto">
              {subject.title}
            </p>
          )}
          {options.showProgress && (
            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={subject.title} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <div className="h-full rounded-full bg-crimson-600" style={{ width: `${pct}%` }} />
              </div>
              <span className="outline-progress text-xs font-semibold text-navy-900" dir="ltr">
                {pct} %
              </span>
            </div>
          )}
        </div>
      )}
      <nav className="min-h-0 flex-1 overflow-y-auto py-2" aria-label={subject.title}>
        {units.map((unit, ui) => {
          const hasCurrent = unit.lessons.some((l) => l.id === currentId);
          return (
            <details key={unit.id} open={options.expandAll || hasCurrent} className="group/unit">
              <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-3 text-[15px] font-semibold text-navy-900 hover:bg-paper [&::-webkit-details-marker]:hidden">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5 shrink-0 text-muted transition group-open/unit:rotate-90 rtl:-scale-x-100" aria-hidden>
                  <path d="M7 4l7 6-7 6z" />
                </svg>
                {options.numberUnits && <span className="font-display text-crimson-600">{String(ui + 1).padStart(2, "0")}</span>}
                <span className={`min-w-0 flex-1 ${options.wrapTitles ? "" : "truncate"}`}>{unit.title}</span>
                {unit.is_free && <span className="text-xs text-gold-400">★</span>}
              </summary>
              <ol className="pb-2">
                {unit.lessons.map((l) => {
                  const current = l.id === currentId;
                  const completed = statuses.get(l.id) === "completed";
                  const locked = locks.has(l.id);
                  const duration = (l.kind === "video" || l.kind === "youtube") && l.video_duration_seconds ? formatClock(l.video_duration_seconds) : null;
                  return (
                    <li key={l.id}>
                      <Link
                        href={`/${locale}/lessons/${l.id}`}
                        aria-current={current ? "page" : undefined}
                        data-done={completed || undefined}
                        className={`relative flex items-start gap-3 py-2 pe-4 ps-7 text-sm transition ${
                          current ? "bg-navy-50 font-semibold text-navy-900" : "text-ink hover:bg-paper"
                        }`}
                      >
                        {current && <span className="absolute inset-y-1 start-0 w-1 rounded-e bg-crimson-600" aria-hidden />}
                        <OutlineIcon kind={l.kind} topic={l.shownTopic} size="sm" />
                        <span className={`min-w-0 flex-1 pt-1.5 leading-snug ${locked ? "text-muted" : ""}`}>
                          <span className={options.wrapTitles ? "" : "block truncate"}>{l.title}</span>
                          {duration && (
                            <span className="mt-0.5 block text-xs font-normal text-muted" dir="ltr">
                              {duration}
                            </span>
                          )}
                        </span>
                        {locked && !completed && (
                          <span className="activity-locked mt-2 shrink-0 text-muted" title={dict.courseSettings.student.locked}>
                            <LockGlyph className="h-4 w-4" />
                            <span className="sr-only">{dict.courseSettings.student.locked}</span>
                          </span>
                        )}
                        {completed && (
                          <svg viewBox="0 0 20 20" fill="currentColor" className="mt-2 h-4 w-4 shrink-0 text-teal-600" aria-label={dict.progress.completed}>
                            <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
                          </svg>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </details>
          );
        })}
      </nav>
    </>
  );
}
