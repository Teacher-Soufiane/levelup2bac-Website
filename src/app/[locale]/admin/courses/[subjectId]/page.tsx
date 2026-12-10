import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSubjectTree, subjectStyles } from "@/lib/courses";
import { ActivityMeta } from "@/components/activity-meta";
import { InlineTitle } from "@/components/admin/inline-title";
import { OutlineMemory } from "@/components/admin/outline-memory";
import { OutlineViewToggle } from "@/components/admin/outline-view";
import { OUTLINE_VIEW_COOKIE } from "@/lib/outline-view";
import { OutlineGrid, OutlineGridSummary } from "@/components/admin/outline-grid";
import { LockGlyph, OutlineIcon } from "@/components/activity-icon";
import { AddActivity } from "@/components/admin/add-activity";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { MoveButtons, PublishToggle, dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { clearClipboard, copyItem, publishUnitLessons, createUnit, deleteUnit, pasteLesson, pasteUnit, readClipboard, renameLesson, renameUnit, setPrerequisite, setUnitFree } from "../../actions";
import { accessOf } from "@/lib/course-settings";
import { AccessBadge } from "@/components/admin/access-badge";
import { ActivityDialogs, ActivityToolbar, DragHandle, type ToolbarLabels } from "@/components/admin/activity-toolbar";
import { createClient } from "@/lib/supabase/server";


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
  const view = (await cookies()).get(OUTLINE_VIEW_COOKIE)?.value === "grid" ? "grid" : "list";
  const gridLabels = { ...t.grid, published: t.published, draft: t.draft };
  const [clip, { data: allCourses }] = await Promise.all([
    readClipboard(),
    // Every course and unit, for "Move to another unit or course".
    (await createClient()).from("subjects").select("id, title, position, units(id, title, position)").order("position"),
  ]);
  const tb: ToolbarLabels = { ...t.tb, moveUp: t.moveUp, moveDown: t.moveDown, unitTitle: t.unitTitle };
  const destinations = (allCourses ?? []).map((c) => ({
    id: c.id as string,
    title: c.title as string,
    units: [...((c.units ?? []) as { id: string; title: string; position: number }[])].sort((a, b) => a.position - b.position).map(({ id, title }) => ({ id, title })),
  }));
  const copyIcon = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  );
  const copyButton = (type: "lesson" | "unit", id: string) => (
    <form action={copyItem}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="id" value={id} />
      <button
        title={type === "unit" ? t.copyUnit : t.copyActivity}
        aria-label={type === "unit" ? t.copyUnit : t.copyActivity}
        className={`copy-${type} inline-flex h-8 w-8 items-center justify-center rounded-full text-muted ring-1 ring-line transition hover:text-navy-800 hover:ring-navy-700 ${
          clip?.id === id ? "bg-navy-800 text-white ring-navy-800 hover:text-white" : ""
        }`}
      >
        {copyIcon}
      </button>
    </form>
  );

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

      {clip && (
        <div className="clipboard-bar mt-6 flex flex-wrap items-center gap-3 rounded-[var(--radius-card)] border border-navy-700/20 bg-navy-50 px-4 py-3 text-sm text-navy-900">
          {copyIcon}
          <span>
            {t.copied}: <strong className="bidi-plain">{clip.title}</strong>
            <span className="ms-2 text-xs text-muted">{t.pasteNote}</span>
          </span>
          <form action={clearClipboard} className="ms-auto">
            <input type="hidden" name="locale" value={locale} />
            <button className="rounded-full px-3 py-1 text-xs font-semibold text-muted ring-1 ring-line hover:text-navy-800">{t.clearClipboard}</button>
          </form>
        </div>
      )}

      {/* Units and lessons */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-navy-900">{t.units}</h2>
        <OutlineViewToggle view={view} labels={{ list: t.grid.list, grid: t.grid.grid }} />
      </div>
      {subject.units.length === 0 && <p className="mt-3 text-muted">{t.noUnits}</p>}
      <OutlineMemory subjectId={subject.id} />
      <ol className="mt-4 space-y-5">
        {subject.units.map((unit, ui) => (
          <li key={unit.id} id={`unit-${unit.id}`} data-unit={unit.title} className="scroll-mt-28 rounded-[var(--radius-card)] border border-line bg-white shadow-card">
            <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
              <span className="font-display text-3xl font-semibold leading-none text-navy-900">{String(ui + 1).padStart(2, "0")}</span>
              <ActionForm action={renameUnit} className="min-w-0 flex-1">
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={unit.id} />
                <InlineTitle
                  defaultValue={unit.title}
                  label={t.unitTitle}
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
              {unit.lessons.some((l) => !l.is_published) && (
                <form action={publishUnitLessons}>
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={unit.id} />
                  <button className="publish-all inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-teal-700 px-3 py-1 text-xs font-semibold text-white transition hover:bg-teal-800">
                    <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden />
                    {t.publishAll} ({unit.lessons.filter((l) => !l.is_published).length})
                  </button>
                </form>
              )}
              {copyButton("unit", unit.id)}
              <form action={deleteUnit}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={unit.id} />
                <ConfirmButton message={t.confirmDelete} className={dangerBtn}>
                  {t.delete}
                </ConfirmButton>
              </form>
            </div>

            {view === "grid" ? (
              <>
                <OutlineGridSummary lessons={unit.lessons} labels={gridLabels} />
                {unit.lessons.length === 0 ? <p className="px-5 py-4 text-sm text-muted">{t.noLessons}</p> : <OutlineGrid locale={locale} lessons={unit.lessons} labels={gridLabels} />}
              </>
            ) : (
            <ul className="divide-y divide-line" data-unit-list={unit.id}>
              {unit.lessons.length === 0 && <li className="px-5 py-4 text-sm text-muted">{t.noLessons}</li>}
              {unit.lessons.map((lesson, li) => (
                <li
                  key={lesson.id}
                  data-activity={lesson.kind}
                  data-lesson-id={lesson.id}
                  id={`activity-${lesson.id}`}
                  className="activity-row scroll-mt-28 group/row flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5"
                >
                  <DragHandle label={tb.drag} />
                  <OutlineIcon kind={lesson.kind} topic={lesson.shownTopic} />
                  <div className="min-w-0 flex-1">
                    {/* The title is edited right here; Settings opens the full editor. */}
                    <ActionForm action={renameLesson} className="flex min-w-0 items-center">
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="id" value={lesson.id} />
                      <InlineTitle
                        defaultValue={lesson.title}
                        label={t.activityTitle}
                        className="activity-title -ms-2 w-full min-w-0 rounded-lg border border-transparent bg-transparent px-2 py-0.5 font-medium text-navy-900 outline-none hover:border-line focus:border-navy-700 focus:bg-white"
                      />
                      <ActivityMeta lesson={lesson} ta={ta} />
                    </ActionForm>
                    <Link href={`/${locale}/admin/lessons/${lesson.id}`} className="block truncate text-xs text-muted hover:underline">
                      {lesson.shownTopic ? `${ta.topics[lesson.shownTopic]} · ` : ""}
                      {ta.kinds[lesson.kind].name}
                    </Link>
                  </div>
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
                  <ActivityToolbar
                    locale={locale}
                    lessonId={lesson.id}
                    unitId={unit.id}
                    title={lesson.title}
                    isFirst={li === 0}
                    isLast={li === unit.lessons.length - 1}
                    canPaste={clip?.type === "lesson"}
                    labels={tb}
                  />
                </li>
              ))}
            </ul>
            )}

            <div className="border-t border-line bg-paper/60 px-4 py-3 sm:px-5">
              {clip?.type === "lesson" && (
                <ActionForm action={pasteLesson} savedLabel={t.saved} className="paste-lesson mb-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="unit_id" value={unit.id} />
                  <button className={`${ghostBtn} gap-2 border-dashed`}>
                    {copyIcon}
                    {t.pasteHere}: <span className="bidi-plain max-w-[16rem] truncate">{clip.title}</span>
                  </button>
                </ActionForm>
              )}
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

      <ActivityDialogs locale={locale} destinations={destinations} labels={tb} />

      {clip?.type === "unit" && (
        <ActionForm action={pasteUnit} savedLabel={t.saved} className="paste-unit mt-6 flex flex-wrap items-center gap-2">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="subject_id" value={subject.id} />
          <button className={`${primaryBtn} gap-2`}>
            {t.pasteUnit}: <span className="bidi-plain max-w-[20rem] truncate">{clip.title}</span>
          </button>
        </ActionForm>
      )}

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
