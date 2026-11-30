import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { formatBytes, getLessonPage } from "@/lib/courses";
import { signedPlayerUrl } from "@/lib/video/bunny";
import { getLessonQuestions, getMyLessonState, startLesson } from "@/lib/quiz";
import { InteractiveVideo } from "@/components/lesson/interactive-video";
import { QuizSection } from "@/components/lesson/quiz-section";
import { MarkComplete } from "@/components/lesson/mark-complete";
import { ActivityMedia } from "@/components/lesson/activity-media";
import { OutlineIcon } from "@/components/activity-icon";

export async function generateMetadata({ params }: PageProps<"/[locale]/lessons/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  const page = await getLessonPage(lessonId);
  return { title: page?.lesson.title };
}

function fileBadge(name: string) {
  const ext = name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE";
  return ext;
}

export default async function LessonPage({ params }: PageProps<"/[locale]/lessons/[lessonId]">) {
  const { locale, lessonId } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const page = await getLessonPage(lessonId);
  if (!page) notFound();
  const { lesson, unit, subject, materials, prev, next } = page;
  const dict = getDictionary(locale);
  const t = dict.courses;
  const playerUrl = lesson.video_id ? signedPlayerUrl(lesson.video_id) : null;

  await startLesson(lesson.id);
  const questions = await getLessonQuestions(lesson.id);
  const state = await getMyLessonState(lesson.id, profile.id, questions);
  const isCompleted = Boolean(state.progress?.completed_at);
  const checkpoints = questions
    .filter((q) => q.placement === "video" && q.at_seconds !== null)
    .map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.options,
      points: q.points,
      at: q.at_seconds!,
    }));
  const quizQuestions = questions
    .filter((q) => q.placement === "quiz")
    .map((q) => ({
      id: q.id,
      type: q.type,
      prompt: q.prompt,
      options: q.options,
      points: q.points,
    }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href={`/${locale}/dashboard`} className="hover:text-navy-800">
          {t.back}
        </Link>
        <span aria-hidden>/</span>
        <Link href={`/${locale}/courses/${subject.id}`} className="hover:text-navy-800">
          {subject.title}
        </Link>
        <span aria-hidden>/</span>
        <span>{unit.title}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <OutlineIcon kind={lesson.kind} topic={page.shownTopic} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-crimson-600">
            {page.shownTopic ? `${dict.activities.topics[page.shownTopic]} · ` : ""}
            {dict.activities.kinds[lesson.kind].name}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{lesson.title}</h1>
            {isCompleted ? (
              <span className="lesson-status inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-700/20">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                  <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
                </svg>
                {dict.progress.completed}
              </span>
            ) : (
              <span className="lesson-status rounded-full bg-gold-100 px-3 py-1 text-xs font-semibold text-navy-900">{dict.progress.inProgress}</span>
            )}
          </div>
        </div>
      </div>
      {lesson.summary && <p className="mt-2 text-lg text-muted">{lesson.summary}</p>}

      {lesson.video_id && (
        <section className="mt-6">
          {playerUrl ? (
            <>
              <InteractiveVideo
                lessonId={lesson.id}
                src={playerUrl}
                title={lesson.title}
                watermark={profile.email}
                checkpoints={checkpoints}
                answeredIds={state.answeredVideoIds}
                resumeAt={state.progress?.completed_at ? 0 : (state.progress?.video_position_seconds ?? 0)}
                completed={isCompleted}
                labels={dict.quiz}
              />
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                  <path d="M10 2a4 4 0 0 0-4 4v2H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-1V6a4 4 0 0 0-4-4Zm2 6H8V6a2 2 0 1 1 4 0v2Z" />
                </svg>
                {t.protectedNote}
              </p>
            </>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 text-center text-muted">
              {t.videoUnavailable}
            </div>
          )}
        </section>
      )}

      {["youtube", "audio", "pdf", "presentation", "embed"].includes(lesson.kind) && (
        <section className="mt-6">
          <ActivityMedia lesson={lesson} materials={materials} dict={dict} />
        </section>
      )}

      <div className={`mt-8 grid gap-6 ${materials.length ? "lg:grid-cols-[2fr_1fr]" : ""}`}>
        {lesson.body && (
          <article className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.content}</h2>
            <div className="whitespace-pre-line leading-relaxed text-ink" dir="auto">
              {lesson.body}
            </div>
          </article>
        )}
        {materials.length > 0 && (
          <aside className="h-fit rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.materials}</h2>
            <ul className="space-y-2">
              {materials.map((m) => (
                <li key={m.id}>
                  <a
                    href={`/materials/${m.id}`}
                    className="group flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-navy-700 hover:bg-navy-50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-crimson-600 text-[10px] font-bold text-white">
                      {fileBadge(m.file_name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-navy-900">{m.file_name}</span>
                      <span className="text-xs text-muted">{formatBytes(m.size_bytes)}</span>
                    </span>
                    <span className="text-xs font-semibold text-navy-800 opacity-0 transition group-hover:opacity-100">{t.download}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      {quizQuestions.length > 0 && (
        <div className="mt-8">
          <QuizSection
            lessonId={lesson.id}
            questions={quizQuestions}
            attempts={state.quiz.attempts}
            best={state.quiz.best}
            completed={isCompleted}
            labels={dict.quiz}
            exam={
              lesson.kind === "exam"
                ? {
                    once: dict.activities.examOnce,
                    done: dict.activities.examDone,
                  }
                : undefined
            }
          />
        </div>
      )}

      {!lesson.video_id && quizQuestions.length === 0 && !isCompleted && (
        <div className="mt-8 flex justify-center">
          <MarkComplete lessonId={lesson.id} label={dict.progress.markComplete} />
        </div>
      )}

      <nav className="mt-10 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={`/${locale}/lessons/${prev.id}`} className="rounded-2xl border border-line bg-white px-5 py-4 transition hover:border-navy-700">
            <span className="block text-xs uppercase tracking-wider text-muted">
              <span aria-hidden className="inline-block rtl:rotate-180">
                ←
              </span>{" "}
              {t.prev}
            </span>
            <span className="mt-1 block truncate font-medium text-navy-900">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${locale}/lessons/${next.id}`} className="rounded-2xl bg-navy-800 px-5 py-4 text-end text-white transition hover:bg-navy-900">
            <span className="block text-xs uppercase tracking-wider text-white/70">
              {t.next}{" "}
              <span aria-hidden className="inline-block rtl:rotate-180">
                →
              </span>
            </span>
            <span className="mt-1 block truncate font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
