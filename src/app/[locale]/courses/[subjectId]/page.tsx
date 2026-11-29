import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { getSubjectTree, subjectStyles } from "@/lib/courses";
import { getMyLessonStatuses } from "@/lib/quiz";

export async function generateMetadata({ params }: PageProps<"/[locale]/courses/[subjectId]">): Promise<Metadata> {
  const { subjectId } = await params;
  const subject = await getSubjectTree(subjectId);
  return { title: subject?.title };
}

export default async function SubjectPage({ params }: PageProps<"/[locale]/courses/[subjectId]">) {
  const { locale, subjectId } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const [subject, statuses] = await Promise.all([getSubjectTree(subjectId), getMyLessonStatuses(profile.id)]);
  if (!subject) notFound();
  const dict = getDictionary(locale);
  const t = dict.courses;
  const lessonCount = subject.units.reduce((n, u) => n + u.lessons.length, 0);
  const style = subjectStyles[subject.color];

  return (
    <>
      <section className={`${style.card} relative overflow-hidden`}>
        <div aria-hidden className="steps-motif absolute -bottom-4 end-4 h-28 w-36 opacity-20 mix-blend-luminosity sm:end-12" />
        <div className="relative mx-auto max-w-4xl px-4 pb-10 pt-8 sm:px-6">
          <Link href={`/${locale}/dashboard`} className="text-sm opacity-80 hover:opacity-100">
            <span aria-hidden className="inline-block rtl:rotate-180">←</span> {t.back}
          </Link>
          <h1 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">{subject.title}</h1>
          {subject.description && <p className="mt-3 max-w-2xl text-lg opacity-90">{subject.description}</p>}
          <p className="mt-5 flex gap-2 text-sm font-medium">
            <span className={`rounded-full px-3 py-1 ${style.chip}`}>
              {subject.units.length} {t.units}
            </span>
            <span className={`rounded-full px-3 py-1 ${style.chip}`}>
              {lessonCount} {t.lessons}
            </span>
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {subject.units.length === 0 && <p className="text-center text-muted">{t.empty}</p>}
        <ol className="space-y-8">
          {subject.units.map((unit, ui) => (
            <li key={unit.id}>
              <h2 className="flex items-baseline gap-3 text-xl font-semibold text-navy-900">
                <span className="font-display text-2xl text-crimson-600">{String(ui + 1).padStart(2, "0")}</span>
                {unit.title}
              </h2>
              {unit.lessons.length === 0 ? (
                <p className="mt-3 text-sm text-muted">{t.empty}</p>
              ) : (
                <ol className="mt-4 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
                  {unit.lessons.map((lesson, li) => (
                    <li key={lesson.id} className="border-b border-line last:border-0">
                      <Link href={`/${locale}/lessons/${lesson.id}`} className="group flex items-center gap-4 px-5 py-4 transition hover:bg-paper">
                        {statuses.get(lesson.id) === "completed" ? (
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white"
                            title={dict.progress.completed}
                            data-done="true"
                          >
                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
                              <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
                            </svg>
                            <span className="sr-only">{dict.progress.completed}</span>
                          </span>
                        ) : (
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold group-hover:bg-navy-800 group-hover:text-white ${
                              statuses.get(lesson.id) === "in_progress" ? "bg-gold-100 text-navy-900 ring-2 ring-gold-400" : "bg-navy-50 text-navy-800"
                            }`}
                          >
                            {li + 1}
                          </span>
                        )}
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-navy-900">{lesson.title}</span>
                          {lesson.summary && <span className="block truncate text-sm text-muted">{lesson.summary}</span>}
                        </span>
                        {lesson.video_id && (
                          <span className="hidden rounded-full bg-crimson-50 px-2.5 py-0.5 text-xs font-medium text-crimson-700 sm:inline">
                            ▶ {t.hasVideo}
                          </span>
                        )}
                        <span aria-hidden className="text-muted rtl:rotate-180">→</span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}
