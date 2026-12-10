import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { bacToolsStrings } from "@/lib/bac-tools/strings";

export async function generateMetadata({ params }: PageProps<"/[locale]/bac-tools/exams">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = bacToolsStrings(locale);
  return { title: t.examsTitle, description: t.examsLead };
}

/**
 * The teacher's interactive corrected exams (60 exams, plain HTML + JS) live in
 * public/bac-exams and are shown here in a full-height frame under the site header.
 * Arabic pages open the help in Darija, French and English pages in English.
 */
export default async function ExamsPage({ params }: PageProps<"/[locale]/bac-tools/exams">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = bacToolsStrings(locale);
  const lang = locale === "ar" ? "da" : "en";

  return (
    <div className="mx-auto max-w-6xl px-0 pt-6 pb-4 sm:px-6 md:pt-10">
      <div className="px-4 sm:px-0">
        <nav className="mb-3 text-sm">
          <Link href={`/${locale}/bac-tools`} className="font-medium text-navy-800 hover:text-crimson-600">
            <span aria-hidden className="inline-block rtl:-scale-x-100">←</span> {t.hubTitle}
          </Link>
        </nav>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-navy-900 sm:text-4xl">{t.examsTitle}</h1>
        <p className="mt-2 max-w-3xl leading-relaxed text-muted sm:text-lg">{t.examsLead}</p>
        <p className="mt-2 text-sm font-semibold text-crimson-700" dir="auto">{t.examsCount}</p>
      </div>
      <iframe
        src={`/bac-exams/index.html?embed=1&lang=${lang}`}
        title={t.examsTitle}
        className="mt-5 block h-[calc(100dvh-4.5rem)] w-full overflow-hidden border-y border-line bg-[#edf4fa] sm:rounded-[var(--radius-card)] sm:border"
        allow="clipboard-write"
      />
    </div>
  );
}
