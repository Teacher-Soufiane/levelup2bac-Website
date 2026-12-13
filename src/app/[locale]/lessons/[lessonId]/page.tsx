import { notFound } from "next/navigation";
import { ExternalVideo } from "@/components/lesson/external-video";
import { externalVideoSrc, readExternalVideo } from "@/lib/activities";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { courseLocks, formatBytes, getLessonPage } from "@/lib/courses";
import Link from "next/link";
import { signedPlayerUrl } from "@/lib/video/bunny";
import { getLessonQuestions, getMyLessonState, getMyLessonStatuses, startLesson } from "@/lib/quiz";
import { InteractiveVideo } from "@/components/lesson/interactive-video";
import { QuizSection } from "@/components/lesson/quiz-section";
import { ActivityTimer } from "@/components/lesson/activity-timer";
import { ActivityMedia } from "@/components/lesson/activity-media";
import { LockGlyph, OutlineIcon } from "@/components/activity-icon";
import { CoursePlayer } from "@/components/player/course-player";
import { PlayerOutline } from "@/components/player/player-outline";
import { LessonComments } from "@/components/lesson/lesson-comments";
import { CommentsDrawer } from "@/components/lesson/comments-drawer";
import { getLessonComments } from "@/lib/comments/data";
import { commentStrings } from "@/lib/comments/strings";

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
  // Independent reads go out together: each one is a round trip to the database.
  const [profile, page] = await Promise.all([requireProfile(locale), getLessonPage(lessonId)]);
  const watermark = { email: profile.email, id: profile.id };
  if (!page) notFound();
  const { lesson, subject, materials, prev, next } = page;
  const dict = getDictionary(locale);
  const t = dict.courses;
  const playerUrl = lesson.video_id ? signedPlayerUrl(lesson.video_id) : null;
  // A Wistia/Vimeo video from the teacher's existing library (no Bunny video).
  const externalVideo = lesson.kind === "video" && !lesson.video_id ? readExternalVideo(lesson.media_url) : null;

  const options = page.player;
  const backLink =
    options.back === "none"
      ? null
      : options.back === "dashboard"
        ? { href: `/${locale}/dashboard`, label: t.back }
        : { href: `/${locale}/courses/${subject.id}`, label: t.player.backToCourse };
  const earlierStatuses = await getMyLessonStatuses(profile.id);
  const locks = courseLocks({ navigation: page.navigation, units: page.units }, earlierStatuses, profile.role === "admin");
  const outlineFor = (statuses: typeof earlierStatuses) =>
    options.outline ? (
      <PlayerOutline locale={locale} subject={subject} units={page.units} statuses={statuses} currentId={lesson.id} options={options} locks={locks} dict={dict} />
    ) : null;

  // Course navigation rule: an earlier activity must be completed first.
  const lock = locks.get(lesson.id);
  if (lock) {
    const ts = dict.courseSettings.student;
    return (
      <CoursePlayer locale={locale} outline={outlineFor(earlierStatuses)} prev={prev} next={next} fill={false} navBar={options.navBar} back={backLink} labels={t.player}>
        <div className="activity-lock mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-paper-deep text-navy-800">
            <LockGlyph className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-3xl font-semibold text-navy-900" dir="auto">
            {lesson.title}
          </h1>
          <p className="mt-2 text-muted">{ts.lockedTitle}</p>
          <div className="mt-6 w-full rounded-2xl border border-line bg-white p-5 shadow-card">
            <p className="text-sm text-muted">{ts.finishFirst}</p>
            <p className="mt-1 font-semibold text-navy-900" dir="auto">
              {lock.title}
            </p>
            <Link href={`/${locale}/lessons/${lock.id}`} className="go-to-blocker mt-4 inline-flex rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900">
              {ts.goTo}
            </Link>
          </div>
        </div>
      </CoursePlayer>
    );
  }

  const [, questions, comments] = await Promise.all([startLesson(lesson.id), getLessonQuestions(lesson.id), getLessonComments(lesson.id)]);
  const cs = commentStrings(locale);
  const commentProps = comments ? { lessonId: lesson.id, locale, initial: comments, isAdmin: profile.role === "admin", labels: cs } : null;
  const state = await getMyLessonState(lesson.id, profile.id, questions);
  const isCompleted = Boolean(state.progress?.completed_at);
  // Opening the activity just started it: no need to read every status again.
  const statuses = new Map(earlierStatuses);
  if (!statuses.has(lesson.id)) statuses.set(lesson.id, isCompleted ? "completed" : "in_progress");
  // Embeds, PDFs and presentations with nothing else on the page fill the whole player.
  const fill =
    ["embed", "pdf", "presentation"].includes(lesson.kind) &&
    !lesson.body &&
    !questions.some((q) => q.placement === "quiz") &&
    (lesson.kind === "embed" ? Boolean(lesson.media_url) : materials.length > 0);
  // No Bunny video and no quiz: completes after enough real time on the page.
  const timedActivity = !lesson.video_id && !questions.some((q) => q.placement === "quiz");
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

  const statusNode = isCompleted ? (
    <span className="lesson-status inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-800 ring-1 ring-teal-700/20">
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
        <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
      </svg>
      <span className="hidden sm:inline">{dict.progress.completed}</span>
    </span>
  ) : (
    <span className="lesson-status hidden whitespace-nowrap rounded-full bg-gold-100 px-2.5 py-1 text-xs font-semibold text-navy-900 sm:inline">
      {dict.progress.inProgress}
    </span>
  );

  return (
    <CoursePlayer
      locale={locale}
      outline={outlineFor(statuses)}
      status={statusNode}
      prev={prev}
      next={next}
      fill={fill}
      navBar={options.navBar}
      back={backLink}
      labels={t.player}
      extra={fill && commentProps ? <CommentsDrawer {...commentProps} /> : null}
    >
      {timedActivity && !isCompleted && profile.role !== "admin" && <ActivityTimer lessonId={lesson.id} />}
      {fill ? (
        <ActivityMedia lesson={lesson} materials={materials} dict={dict} fill />
      ) : (
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center gap-4">
            <OutlineIcon kind={lesson.kind} topic={page.shownTopic} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-crimson-600">
                {page.shownTopic ? `${dict.activities.topics[page.shownTopic]} · ` : ""}
                {dict.activities.kinds[lesson.kind].name}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <h1 className="bidi-plain font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{lesson.title}</h1>
              </div>
            </div>
          </div>
          {lesson.summary && <p className="bidi-plain mt-2 text-lg text-muted">{lesson.summary}</p>}

          {!lesson.video_id && !lesson.media_url && !lesson.body && materials.length === 0 && questions.length === 0 && (
            <p className="lesson-empty mt-8 rounded-[var(--radius-card)] border border-dashed border-line bg-white px-6 py-10 text-center text-muted">
              {t.lessonEmpty}
            </p>
          )}

          {lesson.video_id && (
            <section className="mt-6">
              {playerUrl ? (
                <>
                  <InteractiveVideo
                    lessonId={lesson.id}
                    src={playerUrl}
                    title={lesson.title}
                    watermark={watermark}
                    checkpoints={checkpoints}
                    answeredIds={state.answeredVideoIds}
                    resumeAt={state.progress?.completed_at ? 0 : (state.progress?.video_position_seconds ?? 0)}
                    completed={isCompleted}
                    autoNextHref={options.autoNext && next ? `/${locale}/lessons/${next.id}` : null}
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

          {externalVideo && (
            <section className="mt-6">
              <ExternalVideo src={externalVideoSrc(externalVideo)} host={externalVideo.host} title={lesson.title} watermark={watermark} labels={dict.quiz} />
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
                {/* Each paragraph picks its own direction, so Arabic and French paragraphs can sit in one lesson. */}
                <div className="lesson-body space-y-4 whitespace-pre-line leading-relaxed text-ink">
                  {lesson.body.split(/\n\s*\n/).map((para, i) => (
                    <p key={i} dir="auto" className="text-start">
                      {para}
                    </p>
                  ))}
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

          {commentProps && (
            <div className="mt-8">
              <LessonComments {...commentProps} />
            </div>
          )}
        </div>
      )}
    </CoursePlayer>
  );
}
