import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { getProgressReport } from "@/lib/quiz";
import { ProgressSubjects, ProgressTotals } from "@/components/progress/progress-report";

export async function generateMetadata({ params }: PageProps<"/[locale]/progress">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).progress.title } : {};
}

export default async function ProgressPage({ params }: PageProps<"/[locale]/progress">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const dict = getDictionary(locale);
  const report = await getProgressReport(profile.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{dict.progress.title}</h1>
      <p className="mt-1 text-muted">{dict.progress.lead}</p>
      <div className="mt-8">
        <ProgressTotals report={report} locale={locale} dict={dict} />
      </div>
      <div className="mt-8">
        {report.totals.started === 0 && (
          <p className="mb-6 rounded-xl border border-dashed border-line bg-white px-5 py-6 text-center text-muted">{dict.progress.empty}</p>
        )}
        <ProgressSubjects report={report} locale={locale} dict={dict} linkLessons />
      </div>
    </div>
  );
}
