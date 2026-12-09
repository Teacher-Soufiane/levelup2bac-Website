import Link from "next/link";
import { StorageImage } from "@/components/storage-image";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { UnitWithLessons } from "@/lib/courses";
import { ACTIVITY_ICON, TOPIC_ICON, TOPIC_STYLE, formatClock } from "@/lib/activities";
import { courseImageUrl } from "@/lib/course-page";
import { bunnyFrameUrl } from "@/lib/video/bunny";
import { Glyph, LockGlyph } from "@/components/activity-icon";

type Status = "completed" | "in_progress" | undefined;

/**
 * One unit as a grid of picture cards: the teacher's cover image (or a card in
 * the topic's colour), the title over a dark fade, and a tick once completed.
 */
export function UnitGrid({
  unit,
  index,
  locale,
  statuses,
  locks,
  lockedNote,
  gated,
  dict,
}: {
  unit: UnitWithLessons;
  index: number;
  locale: string;
  statuses: Map<string, string>;
  /** Activities the student can't open yet (course navigation rule). */
  locks?: Map<string, unknown>;
  /** Shown instead of "no activities" for a paid unit the student hasn't unlocked. */
  lockedNote?: React.ReactNode;
  /** Activities shown with a lock until the student enrolls (clicking asks them to enroll). */
  gated?: Set<string>;
  dict: Dictionary;
}) {
  return (
    <section className="unit-grid" data-unit={unit.id}>
      <div className="flex flex-wrap items-end gap-x-4 gap-y-2">
        <span className="font-display text-5xl leading-none text-crimson-600">{String(index + 1).padStart(2, "0")}</span>
        <h2 className="min-w-0 flex-1 font-display text-2xl font-semibold text-navy-900 sm:text-3xl" dir="auto">
          {unit.title}
        </h2>
        {unit.is_free && (
          <span className="unit-free rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">★ {dict.coursePage.sample}</span>
        )}
      </div>
      {unit.lessons.length === 0 ? (
        (lockedNote ?? <p className="mt-3 text-sm text-muted">{dict.courses.empty}</p>)
      ) : (
        <ul className="mt-5 grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {unit.lessons.map((lesson) => {
            const status = statuses.get(lesson.id) as Status;
            const isGated = Boolean(gated?.has(lesson.id));
            const locked = isGated || Boolean(locks?.has(lesson.id));
            const url = courseImageUrl(lesson.thumbnail_path) ?? (lesson.kind === "video" ? bunnyFrameUrl(lesson.video_id) : null);
            const topic = lesson.shownTopic;
            return (
              <li key={lesson.id} data-activity={lesson.kind}>
                <Link
                  href={isGated ? "#enroll-title" : `/${locale}/lessons/${lesson.id}`}
                  data-enroll-gate={isGated ? "" : undefined}
                  className="activity-card group relative block aspect-video overflow-hidden rounded-2xl bg-navy-900 shadow-card ring-1 ring-navy-950/10 transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-400"
                >
                  {url ? (
                    <StorageImage
                      src={url}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 290px, (min-width: 1024px) 33vw, (min-width: 480px) 50vw, 100vw"
                      className="object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span aria-hidden className={`absolute inset-0 ${topic ? TOPIC_STYLE[topic].solid : "bg-navy-800"}`} data-topic={topic ?? "none"}>
                      <span className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,255,255,0.28),transparent_55%)]" />
                      <Glyph d={topic ? TOPIC_ICON[topic] : ACTIVITY_ICON[lesson.kind]} className="absolute -end-4 -top-3 h-32 w-32 text-white/20" />
                    </span>
                  )}
                  <span className="absolute start-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-navy-900 shadow-sm" title={dict.activities.kinds[lesson.kind].name}>
                    <Glyph d={ACTIVITY_ICON[lesson.kind]} className="h-4 w-4" />
                  </span>
                  {lesson.video_duration_seconds ? (
                    <span className="absolute end-2.5 top-2.5 rounded-full bg-navy-950/75 px-2 py-0.5 text-xs font-semibold text-white">
                      <bdi dir="ltr">{formatClock(lesson.video_duration_seconds)}</bdi>
                    </span>
                  ) : null}
                  {isGated && (
                    <span className="gated-overlay absolute inset-0 flex items-center justify-center bg-navy-950/20 transition group-hover:bg-navy-950/35">
                      {/* Small see-through lock, so the thumbnail stays visible. */}
                      <span className="gated-lock flex h-8 w-8 items-center justify-center rounded-full bg-white/30 text-white shadow-md ring-1 ring-white/50 backdrop-blur-[2px] transition group-hover:scale-110 group-hover:bg-white/45">
                        <LockGlyph className="h-3.5 w-3.5 drop-shadow" />
                      </span>
                    </span>
                  )}
                  <span className="absolute inset-x-0 bottom-0 flex items-end gap-2 bg-gradient-to-t from-navy-950/90 via-navy-950/60 to-transparent px-3 pb-2.5 pt-10 text-white">
                    {status === "completed" ? (
                      <span className="mb-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-500" data-done="true" title={dict.progress.completed}>
                        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                          <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
                        </svg>
                        <span className="sr-only">{dict.progress.completed}</span>
                      </span>
                    ) : status === "in_progress" ? (
                      <span className="mb-0.5 h-5 w-5 shrink-0 rounded-full border-[3px] border-gold-400 border-e-white/30" aria-label={dict.progress.inProgress} title={dict.progress.inProgress} />
                    ) : locked ? (
                      <span className="activity-locked mb-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/25" title={dict.courseSettings.student.locked}>
                        <LockGlyph className="h-3 w-3" />
                        <span className="sr-only">{dict.courseSettings.student.locked}</span>
                      </span>
                    ) : null}
                    <span className="line-clamp-2 text-[15px] font-semibold leading-snug drop-shadow" dir="auto">
                      {lesson.title}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
