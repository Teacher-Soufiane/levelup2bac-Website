import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { bacToolsStrings } from "@/lib/bac-tools/strings";
import { examAccess } from "@/lib/bac-tools/exam-access";
import { ExamsFrame } from "@/components/bac-tools/exams-frame";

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
 * 2017-2020 are free; 2021-2026 open only for students enrolled in the paid course
 * (their files come from the /exam-data route, which checks this again).
 */
export default async function ExamsPage({ params }: PageProps<"/[locale]/bac-tools/exams">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = bacToolsStrings(locale);
  const lang = locale === "ar" ? "da" : "en";
  const { paid, signedIn, courseId } = await examAccess();
  const enrollHref = courseId ? `/${locale}/courses/${courseId}` : signedIn ? `/${locale}/dashboard` : `/${locale}/signup`;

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
        {!paid && <p className="mt-1 text-sm text-muted">🔒 {t.examsFreeNote}</p>}
      </div>
      <ExamsFrame
        src={`/bac-exams/index.html?embed=1&lang=${lang}${paid ? "&paid=1" : ""}`}
        title={t.examsTitle}
        gate={{ title: t.examsGateTitle, body: t.examsGateBody, cta: t.examsGateCta, href: enrollHref, close: t.close }}
      />
    </div>
  );
}
