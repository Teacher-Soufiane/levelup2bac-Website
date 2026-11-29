import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireAdmin, type Profile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getProgressReport } from "@/lib/quiz";
import { ProgressSubjects, ProgressTotals } from "@/components/progress/progress-report";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/students/[studentId]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).report.title } : {};
}

/** One student's activity, progress and scores (admins only: the admin layout checks the role). */
export default async function StudentReportPage({ params }: PageProps<"/[locale]/admin/students/[studentId]">) {
  const { locale, studentId } = await params;
  if (!isLocale(locale) || !/^[0-9a-f-]{36}$/i.test(studentId)) notFound();
  await requireAdmin(locale);
  const dict = getDictionary(locale);
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, email, full_name, role, locale, is_active, created_at").eq("id", studentId).maybeSingle();
  if (!data) notFound();
  const student = data as Profile;
  const report = await getProgressReport(student.id);

  return (
    <>
      <Link href={`/${locale}/admin/students`} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">←</span> {dict.report.back}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{student.full_name || dict.admin.noName}</h1>
        {!student.is_active && (
          <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 text-xs font-medium text-crimson-700">{dict.admin.inactive}</span>
        )}
      </div>
      <p className="mt-1 text-muted" dir="ltr">
        {student.email}
      </p>
      <div className="mt-8">
        <ProgressTotals report={report} locale={locale} dict={dict} />
      </div>
      <div className="mt-8">
        {report.totals.started === 0 && (
          <p className="mb-6 rounded-xl border border-dashed border-line bg-white px-5 py-6 text-center text-muted">{dict.report.noActivity}</p>
        )}
        <ProgressSubjects report={report} locale={locale} dict={dict} linkLessons={false} />
      </div>
    </>
  );
}
