import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSubjectTree, SUBJECT_COLORS, subjectStyles } from "@/lib/courses";
import { ActivityMeta } from "@/components/activity-meta";
import { OutlineIcon } from "@/components/activity-icon";
import { AddActivity } from "@/components/admin/add-activity";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { ColorPicker } from "@/components/admin/color-picker";
import { MoveButtons, PublishToggle, dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { createUnit, deleteSubject, deleteUnit, renameUnit, setUnitFree, updateSubject } from "../../actions";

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
        <PublishToggle table="subjects" id={subject.id} locale={locale} published={subject.is_published} labels={toggleLabels} />
        <Link href={`/${locale}/admin/courses/${subject.id}/page-layout`} className={`${primaryBtn} edit-course-page ms-auto`}>
          {dict.coursePage.edit}
        </Link>
        <Link href={`/${locale}/courses/${subject.id}`} className={ghostBtn}>
          {t.preview}
        </Link>
      </div>

      {/* Subject details */}
      <details className="mt-6 rounded-[var(--radius-card)] border border-line bg-white shadow-card">
        <summary className="cursor-pointer select-none px-5 py-4 font-semibold text-navy-900">{t.edit}</summary>
        <ActionForm action={updateSubject} savedLabel={t.saved} className="grid gap-4 border-t border-line p-5">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={subject.id} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.subjectTitle}</span>
            <input name="title" required maxLength={160} defaultValue={subject.title} className={inputClass} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.description}</span>
            <textarea name="description" rows={2} maxLength={2000} defaultValue={subject.description} className={inputClass} />
          </label>
          <ColorPicker
            name="color"
            defaultValue={subject.color}
            label={t.color}
            options={SUBJECT_COLORS.map((c) => ({
              value: c,
              label: t.colors[c],
            }))}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button className={primaryBtn}>{t.save}</button>
          </div>
        </ActionForm>
        <form action={deleteSubject} className="border-t border-line px-5 py-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={subject.id} />
          <ConfirmButton message={t.confirmDelete} className={dangerBtn}>
            {t.delete}
          </ConfirmButton>
        </form>
      </details>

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
