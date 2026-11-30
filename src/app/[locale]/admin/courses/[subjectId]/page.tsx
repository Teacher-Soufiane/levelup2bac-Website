import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSubjectTree, subjectStyles } from "@/lib/courses";
import { ActivityMeta } from "@/components/activity-meta";
import { LockGlyph, OutlineIcon } from "@/components/activity-icon";
import { AddActivity } from "@/components/admin/add-activity";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { MoveButtons, PublishToggle, dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { createUnit, deleteUnit, renameUnit, setPrerequisite, setUnitFree } from "../../actions";
import { accessOf } from "@/lib/course-settings";
import { AccessBadge } from "@/components/admin/access-badge";


export async function generateMetadata({ params }: PageProps<"/[locale]/admin/courses/[subjectId]">): Promise<Metadata> {
  const { subjectId } = await params;
  const subject = await getSubjectTree(subjectId);
  return { title: subject?.title };
}

export default async function AdminSubjectPage({ params }: PageProps<"/[locale]/admin/courses/[subjectId]">) {
  const { locale, subjectId } = await params;
  if (!isLocale(locale)) notFound();
  const subject = await getSubjectTree(subjectId);
  if (!subject) notFound();
  const dict = getDictionary(locale);
  const t = dict.adminCourses;
  const ta = dict.activities;
  const toggleLabels = {
    published: t.published,
    draft: t.draft,
    publish: t.publish,
    unpublish: t.unpublish,
  };
  const moveLabels = { up: t.moveUp, down: t.moveDown };
  const ts = dict.courseSettings;
  const access = accessOf(subject);

  return (
    <>
      <Link href={`/${locale}/admin/courses`} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">
          ←
        </span>{" "}
        {t.backToCourses}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className={`h-10 w-2 rounded-full ${subjectStyles[subject.color].bar}`} aria-hidden />
        <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{subject.title}</h1>
        <AccessBadge href={`/${locale}/admin/courses/${subject.id}/settings#access`} access={access} label={ts.badges[access]} />
        <Link href={`/${locale}/admin/courses/${subject.id}/settings`} className={`${ghostBtn} course-settings-link ms-auto`}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
            <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
          </svg>
          {dict.courseSettings.open}
        </Link>
        <Link href={`/${locale}/admin/courses/${subject.id}/page-layout`} className={`${primaryBtn} edit-course-page`}>
          {dict.coursePage.edit}
        </Link>
        <Link href={`/${locale}/courses/${subject.id}`} className={ghostBtn}>
          {t.preview}
        </Link>
      </div>

      {/* Units and lessons */}
      <h2 className="mt-10 text-xl font-semibold text-navy-900">{t.units}</h2>
      {subject.units.length === 0 && <p className="mt-3 text-muted">{t.noUnits}</p>}
      <ol className="mt-4 space-y-5">
        {subject.units.map((unit, ui) => (
          <li key={unit.id} data-unit={unit.title} className="rounded-[var(--radius-card)] border border-line bg-white shadow-card">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
              <span className="font-display text-3xl font-semibold leading-none text-navy-900">{String(ui + 1).padStart(2, "0")}</span>
              <ActionForm action={renameUnit} className="min-w-0 flex-1">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={unit.id} />
                <input
                  name="title"
                  defaultValue={unit.title}
                  maxLength={160}
                  aria-label={t.unitTitle}
                  className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-semibold text-navy-900 outline-none hover:border-line focus:border-navy-700 focus:bg-white"
                />
              </ActionForm>
              <form action={setUnitFree}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={unit.id} />
                <input type="hidden" name="value" value={String(!unit.is_free)} />
                <button
                  title={unit.is_free ? ta.makePaid : ta.makeFree}
                  className={`free-toggle whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                    unit.is_free ? "bg-gold-100 text-navy-900 ring-1 ring-gold-400/60" : "text-muted ring-1 ring-dashed ring-line hover:text-navy-800"
                  }`}
                >
                  {unit.is_free ? `★ ${ta.free}` : `☆ ${ta.free}`}
                  <span className="sr-only"> · {unit.is_free ? ta.makePaid : ta.makeFree}</span>
                </button>
              </form>
              <PublishToggle table="units" id={unit.id} locale={locale} published={unit.is_published} labels={toggleLabels} />
              <MoveButtons
                table="units"
                id={unit.id}
                locale={locale}
                isFirst={ui === 0}
                isLast={ui === subject.units.length - 1}
                labels={moveLabels}
              />
              <form action={deleteUnit}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={unit.id} />
                <ConfirmButton message={t.confirmDelete} className={dangerBtn}>
                  {t.delete}
                </ConfirmButton>
              </form>
            </div>

            <ul className="divide-y divide-line">
              {unit.lessons.length === 0 && <li className="px-5 py-4 text-sm text-muted">{t.noLessons}</li>}
              {unit.lessons.map((lesson, li) => (
                <li key={lesson.id} data-activity={lesson.kind} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
                  <OutlineIcon kind={lesson.kind} topic={lesson.shownTopic} />
                  <Link href={`/${locale}/admin/lessons/${lesson.id}`} className="group min-w-0 flex-1">
                    <span className="block truncate font-medium text-navy-900 group-hover:underline">
                      {lesson.title}
                      <ActivityMeta lesson={lesson} ta={ta} />
                    </span>
                    <span className="block truncate text-xs text-muted">
                      {lesson.shownTopic ? `${ta.topics[lesson.shownTopic]} · ` : ""}
                      {ta.kinds[lesson.kind].name}
                    </span>
                  </Link>
                  {subject.navigation === "prerequisites" && (
                    <form action={setPrerequisite}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={lesson.id} />
                      <input type="hidden" name="value" value={String(!lesson.is_prerequisite)} />
                      <button
                        title={lesson.is_prerequisite ? ts.navigation.removePrerequisite : ts.navigation.makePrerequisite}
                        className={`prerequisite-toggle inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
                          lesson.is_prerequisite ? "bg-navy-800 text-white" : "text-muted ring-1 ring-line hover:text-navy-800"
                        }`}
                        aria-pressed={lesson.is_prerequisite}
                      >
                        <LockGlyph className="h-3.5 w-3.5" />
                        {ts.navigation.prerequisite}
                      </button>
                    </form>
                  )}
                  <PublishToggle table="lessons" id={lesson.id} locale={locale} published={lesson.is_published} labels={toggleLabels} />
                  <MoveButtons
                    table="lessons"
                    id={lesson.id}
                    locale={locale}
                    isFirst={li === 0}
                    isLast={li === unit.lessons.length - 1}
                    labels={moveLabels}
                  />
                </li>
              ))}
            </ul>

            <div className="border-t border-line bg-paper/60 px-4 py-3 sm:px-5">
              <AddActivity
                locale={locale}
                unitId={unit.id}
                labels={{
                  ...ta,
                  uploading: t.uploading,
                  failed: t.uploadFailed,
                  tooBig: t.fileTooBig,
                }}
              />
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-6 rounded-[var(--radius-card)] border border-dashed border-navy-700/30 bg-white/60 p-5">
        <h3 className="font-semibold text-navy-900">{t.newUnit}</h3>
        <ActionForm action={createUnit} resetOnSave className="mt-3 flex flex-wrap gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="subject_id" value={subject.id} />
          <input
            name="title"
            required
            maxLength={160}
            placeholder={t.unitTitle}
            aria-label={t.unitTitle}
            className={`${inputClass} min-w-0 flex-1`}
          />
          <button className={primaryBtn}>+ {t.add}</button>
        </ActionForm>
      </section>
    </>
  );
}
