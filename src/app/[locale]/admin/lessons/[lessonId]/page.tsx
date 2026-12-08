import { RememberActivity } from "@/components/admin/outline-memory";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { formatBytes, getLessonPage } from "@/lib/courses";
import { isBunnyConfigured, isBunnyTokenAuthOn, isBunnyUploadConfigured } from "@/lib/video/bunny";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { MaterialUploader } from "@/components/admin/material-uploader";
import { MoveButtons, PublishToggle, dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { getQuestionsWithKeys } from "@/lib/quiz";
import { QuestionsPanel } from "@/components/admin/questions-panel";
import { ActivityIcon, OutlineIcon } from "@/components/activity-icon";
import { ACCEPT, ACTIVITY_CATEGORIES, QUESTION_KINDS, TOPICS, guessTopic, readExternalVideo } from "@/lib/activities";
import { VideoSourceField } from "@/components/admin/video-source-field";
import { VideoProcessing, VideoUploader } from "@/components/admin/video-uploader";
import { deleteLesson, deleteMaterial, updateLesson } from "../../actions";
import { KindFields } from "@/components/admin/kind-fields";
import { LessonPicture } from "@/components/admin/lesson-picture";
import { courseImageUrl } from "@/lib/course-page";
import { bunnyFrameUrl } from "@/lib/video/bunny";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/lessons/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  const page = await getLessonPage(lessonId);
  return { title: page?.lesson.title };
}

export default async function AdminLessonPage({ params }: PageProps<"/[locale]/admin/lessons/[lessonId]">) {
  const { locale, lessonId } = await params;
  if (!isLocale(locale)) notFound();
  const page = await getLessonPage(lessonId);
  if (!page) notFound();
  const { lesson, unit, subject, materials } = page;
  const dict = getDictionary(locale);
  const t = dict.adminCourses;
  const ta = dict.activities;
  const [questions, { data: thumb }] = await Promise.all([
    getQuestionsWithKeys(lesson.id),
    (await createClient()).from("lessons").select("thumbnail_path").eq("id", lesson.id).maybeSingle(),
  ]);
  const kind = lesson.kind;
  const showQuestions = QUESTION_KINDS.includes(kind) || questions.length > 0;
  const mediaValue = kind === "youtube" && lesson.media_url ? `https://www.youtube.com/watch?v=${lesson.media_url}` : lesson.media_url;
  const label = "mb-1.5 block text-sm font-medium text-navy-900";
  const external = readExternalVideo(lesson.media_url);
  const tp = dict.coursePage;

  return (
    <>
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href={`/${locale}/admin/courses`} className="hover:text-navy-800">
          {t.backToCourses}
        </Link>
        <span aria-hidden>/</span>
        <RememberActivity subjectId={subject.id} lessonId={lesson.id} unitId={unit.id} />
        <Link href={`/${locale}/admin/courses/${subject.id}#activity-${lesson.id}`} className="hover:text-navy-800">
          {subject.title}
        </Link>
        <span aria-hidden>/</span>
        <span>{unit.title}</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <ActivityIcon kind={kind} tile />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-crimson-600">{ta.kinds[kind].name}</p>
          <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{lesson.title}</h1>
        </div>
        <PublishToggle
          table="lessons"
          id={lesson.id}
          locale={locale}
          published={lesson.is_published}
          labels={{ published: t.published, draft: t.draft, publish: t.publish, unpublish: t.unpublish }}
        />
        <Link href={`/${locale}/lessons/${lesson.id}`} className={`${ghostBtn} ms-auto`}>
          {t.preview}
        </Link>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-navy-900">{t.lessonSettings}</h2>
          <ActionForm action={updateLesson} savedLabel={t.saved} className="space-y-4">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={lesson.id} />
            <label className="block">
              <span className={label}>{ta.type}</span>
              <select name="kind" defaultValue={kind} className={inputClass}>
                {ACTIVITY_CATEGORIES.map((c) => (
                  <optgroup key={c.id} label={ta.categories[c.id]}>
                    {c.kinds.map((k) => (
                      <option key={k} value={k}>
                        {ta.kinds[k].name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className={label}>{ta.topic}</legend>
              <div className="flex flex-wrap gap-2">
                {[
                  { value: "", name: ta.topicAuto, icon: <OutlineIcon kind={kind} topic={lesson.topic ? (guessTopic(lesson.title) ?? (kind === "video" || kind === "youtube" ? "video" : null)) : page.shownTopic} /> },
                  ...TOPICS.map((tp) => ({ value: tp, name: ta.topics[tp], icon: <OutlineIcon kind={kind} topic={tp} /> })),
                  { value: "general", name: ta.topics.general, icon: <OutlineIcon kind={kind} topic={null} /> },
                ].map((o) => (
                  <label
                    key={o.value || "auto"}
                    className="topic-choice flex cursor-pointer items-center gap-2 rounded-xl border border-line bg-white py-1.5 pe-3 ps-1.5 text-sm transition hover:border-navy-700 has-[:checked]:border-navy-800 has-[:checked]:bg-navy-50 has-[:checked]:font-semibold has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-navy-100"
                  >
                    <input type="radio" name="topic" value={o.value} defaultChecked={(lesson.topic ?? "") === o.value} className="sr-only" />
                    {o.icon}
                    {o.name}
                  </label>
                ))}
              </div>
              <span className="mt-1 block text-xs text-muted">{ta.topicAutoHelp}</span>
            </fieldset>
            <label className="block">
              <span className={label}>{ta.titleLabel}</span>
              <input name="title" required maxLength={160} defaultValue={lesson.title} className={inputClass} />
            </label>
            <label className="block">
              <span className={label}>{t.summary}</span>
              <input name="summary" maxLength={500} defaultValue={lesson.summary} className={inputClass} />
            </label>
            <KindFields
              initialKind={kind}
              sections={[
                {
                  kinds: ["video"],
                  always: Boolean(lesson.video_id),
                  node: (
                    <VideoSourceField
                      initialSource={external?.host ?? "bunny"}
                      library={isBunnyUploadConfigured ? { locale, labels: dict.videoLibrary } : undefined}
                      values={{
                        bunny: lesson.video_id ?? "",
                        wistia: external?.host === "wistia" ? external.id : "",
                        vimeo: external?.host === "vimeo" ? `https://vimeo.com/${external.id}${external.hash ? `/${external.hash}` : ""}` : "",
                      }}
                      labels={{
                        video: ta.videoSource.label,
                        source: ta.videoSource.label,
                        sources: {
                          bunny: { name: ta.videoSource.bunny, help: t.videoHelp, placeholder: "https://iframe.mediadelivery.net/play/…" },
                          wistia: { name: "Wistia", help: ta.videoSource.wistiaHelp, placeholder: "o1iuoi0nle" },
                          vimeo: { name: "Vimeo", help: ta.videoSource.vimeoHelp, placeholder: "https://vimeo.com/123456789" },
                        },
                        externalNote: ta.videoSource.externalNote,
                      }}
                      bunnyNotes={
                        <>
                          {isBunnyUploadConfigured ? (
                            <VideoUploader locale={locale} lessonId={lesson.id} title={lesson.title} labels={dict.videoUpload} />
                          ) : (
                            isBunnyConfigured && <span className="mt-2 block rounded-lg bg-gold-100 px-3 py-2 text-xs text-navy-900">{dict.videoUpload.notConfigured}</span>
                          )}
                          {isBunnyUploadConfigured && lesson.video_id && <VideoProcessing locale={locale} videoId={lesson.video_id} labels={dict.videoUpload} />}
                          {!isBunnyConfigured && <span className="mt-2 block rounded-lg bg-gold-100 px-3 py-2 text-xs text-navy-900">{t.videoNotConfigured}</span>}
                          {isBunnyConfigured && !isBunnyTokenAuthOn && (
                            <span className="mt-2 block rounded-lg bg-crimson-50 px-3 py-2 text-xs text-crimson-700">{t.videoNoToken}</span>
                          )}
                        </>
                      }
                    />
                  ),
                },
                ...(["youtube", "audio", "embed"] as const).map((k) => ({
                  kinds: [k],
                  node: (
                    <label className="block">
                      <span className={label}>{k === "youtube" ? ta.youtubeUrl : k === "audio" ? ta.audioUrl : ta.embedUrl}</span>
                      <input
                        name="media_url"
                        defaultValue={kind === k ? mediaValue : ""}
                        dir="ltr"
                        required={k !== "audio"}
                        className={`${inputClass} font-mono text-sm`}
                        aria-describedby={`media-help-${k}`}
                      />
                      <span id={`media-help-${k}`} className="mt-1 block text-xs text-muted">
                        {k === "youtube" ? ta.youtubeHelp : k === "audio" ? ta.audioHelp : ta.embedHelp}
                      </span>
                    </label>
                  ),
                })),
                {
                  kinds: ["pdf", "presentation", "file"],
                  node: <p className="rounded-lg bg-navy-50 px-3 py-2 text-sm text-navy-900">{ta.fileHint}</p>,
                },
                {
                  kinds: ["presentation"],
                  node: <p className="text-xs text-muted">{ta.presentationNote}</p>,
                },
                { kinds: ["quiz", "exam"], node: <p className="rounded-lg bg-navy-50 px-3 py-2 text-sm text-navy-900">{ta.quizHint}</p> },
              ]}
            />
            <label className="block">
              <span className={label}>{t.body}</span>
              <textarea name="body" rows={kind === "text" ? 12 : 4} maxLength={50000} defaultValue={lesson.body} className={`${inputClass} leading-relaxed`} />
            </label>
            <button className={primaryBtn}>{t.save}</button>
          </ActionForm>
        </section>

        <div className="space-y-6">
          <LessonPicture
            locale={locale}
            subjectId={subject.id}
            lessonId={lesson.id}
            url={courseImageUrl((thumb?.thumbnail_path as string | null | undefined) ?? null)}
            fallbackUrl={kind === "video" ? bunnyFrameUrl(lesson.video_id) : null}
            labels={{
              title: tp.picture,
              lead: tp.pictureLead,
              add: tp.addPicture,
              change: tp.changePicture,
              remove: tp.removePicture,
              uploading: t.uploading,
              failed: t.uploadFailed,
              tooBig: t.fileTooBig,
              fromVideo: tp.fromVideo,
            }}
          />
          <section className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-6">
            <h2 className="mb-4 text-lg font-semibold text-navy-900">{t.materials}</h2>
            {materials.length === 0 ? (
              <p className="mb-4 text-sm text-muted">{t.noMaterials}</p>
            ) : (
              <ul className="mb-4 divide-y divide-line rounded-xl border border-line">
                {materials.map((m, i) => (
                  <li key={m.id} className="flex items-center gap-2 px-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-navy-900">{m.file_name}</span>
                      <span className="text-xs text-muted">{formatBytes(m.size_bytes)}</span>
                    </span>
                    <MoveButtons
                      table="lesson_materials"
                      id={m.id}
                      locale={locale}
                      isFirst={i === 0}
                      isLast={i === materials.length - 1}
                      labels={{ up: t.moveUp, down: t.moveDown }}
                    />
                    <form action={deleteMaterial}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={m.id} />
                      <ConfirmButton message={t.confirmDelete} className={dangerBtn}>
                        <span className="sr-only">{t.delete} </span>✕
                      </ConfirmButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
            <MaterialUploader
              lessonId={lesson.id}
              locale={locale}
              labels={{ upload: t.upload, uploading: t.uploading, failed: t.uploadFailed, tooBig: t.fileTooBig }}
              accept={ACCEPT[kind]}
            />
          </section>

          <form action={deleteLesson} className="rounded-[var(--radius-card)] border border-line bg-white p-4">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={lesson.id} />
            <ConfirmButton message={t.confirmDelete} className={dangerBtn}>
              {t.delete}
            </ConfirmButton>
          </form>
        </div>
      </div>

      {showQuestions && (
        <div className="mt-6">
          <QuestionsPanel
            locale={locale}
            lessonId={lesson.id}
            hasVideo={Boolean(lesson.video_id)}
            showVideoGroup={kind === "video" || questions.some((q) => q.placement === "video")}
            questions={questions}
            dict={dict}
          />
        </div>
      )}
    </>
  );
}
