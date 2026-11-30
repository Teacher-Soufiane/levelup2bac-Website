import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSubjectTree } from "@/lib/courses";
import { defaultSections, parseSections } from "@/lib/course-page";
import { CoursePageEditor } from "@/components/admin/course-page-editor";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/courses/[subjectId]/page-layout">): Promise<Metadata> {
  const { locale } = await params;
  return { title: isLocale(locale) ? getDictionary(locale).coursePage.title : undefined };
}

export default async function CoursePageLayout({ params }: PageProps<"/[locale]/admin/courses/[subjectId]/page-layout">) {
  const { locale, subjectId } = await params;
  if (!isLocale(locale)) notFound();
  const subject = await getSubjectTree(subjectId);
  if (!subject) notFound();
  const t = getDictionary(locale).coursePage;
  const sections = parseSections(subject.page_sections, subject.id) ?? defaultSections();
  const units = subject.units.map((u) => ({
    id: u.id,
    title: u.title,
    lessons: u.lessons.map((l) => ({ id: l.id, title: l.title, kind: l.kind, shownTopic: l.shownTopic, thumbnail_path: l.thumbnail_path ?? null })),
  }));

  return (
    <>
      <Link href={`/${locale}/admin/courses/${subject.id}`} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">
          ←
        </span>{" "}
        {subject.title}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-1 max-w-2xl text-muted">{t.lead}</p>
      <CoursePageEditor locale={locale} subjectId={subject.id} initial={sections} units={units} labels={t} />
    </>
  );
}
