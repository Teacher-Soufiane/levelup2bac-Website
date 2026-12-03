import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { listSubjects, subjectStyles, SUBJECT_COLORS } from "@/lib/courses";
import { ActionForm } from "@/components/admin/action-form";
import { MoveButtons, inputClass, primaryBtn } from "@/components/admin/controls";
import { AccessBadge } from "@/components/admin/access-badge";
import { accessOf } from "@/lib/course-settings";
import { ColorPicker } from "@/components/admin/color-picker";
import { createSubject } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/courses">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).adminCourses.title } : {};
}

export default async function AdminCoursesPage({ params }: PageProps<"/[locale]/admin/courses">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.adminCourses;
  const subjects = await listSubjects();

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-1 max-w-2xl text-muted">{t.lead}</p>

      <section id="new-course" className="mt-8 scroll-mt-24 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 className="text-lg font-semibold text-navy-900">{t.newSubject}</h2>
        <ActionForm action={createSubject} className="mt-4 grid gap-4 md:grid-cols-[2fr_3fr_auto] md:items-end">
          <input type="hidden" name="locale" value={locale} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.subjectTitle}</span>
            <input name="title" required maxLength={160} className={inputClass} placeholder="English" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.description}</span>
            <input name="description" maxLength={2000} className={inputClass} />
          </label>
          <button className={primaryBtn}>{t.create}</button>
          <div className="md:col-span-3">
            <ColorPicker name="color" defaultValue="navy" label={t.color} options={SUBJECT_COLORS.map((c) => ({ value: c, label: t.colors[c] }))} />
          </div>
        </ActionForm>
      </section>

      <section className="mt-8">
        {subjects.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-dashed border-line bg-white px-5 py-10 text-center text-muted">
            {t.noSubjects}
          </p>
        ) : (
          <ul className="space-y-3">
            {subjects.map((s, i) => (
              <li key={s.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-white p-3 pe-4 shadow-card sm:flex-nowrap">
                <span className={`h-12 w-2 shrink-0 rounded-full ${subjectStyles[s.color].bar}`} aria-hidden />
                <Link href={`/${locale}/admin/courses/${s.id}`} className="min-w-0 flex-1 group">
                  <span className="block truncate text-lg font-semibold text-navy-900 group-hover:underline">{s.title}</span>
                  <span className="block text-sm text-muted">
                    {s.unitCount} {t.units.toLowerCase()} · {s.lessonCount} {t.lessonsCount}
                  </span>
                </Link>
                <AccessBadge href={`/${locale}/admin/courses/${s.id}/settings#access`} access={accessOf(s)} label={dict.courseSettings.badges[accessOf(s)]} />
                <MoveButtons
                  table="subjects"
                  id={s.id}
                  locale={locale}
                  isFirst={i === 0}
                  isLast={i === subjects.length - 1}
                  labels={{ up: t.moveUp, down: t.moveDown }}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
