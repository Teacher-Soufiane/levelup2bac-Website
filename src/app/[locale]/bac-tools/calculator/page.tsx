import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { bacToolsStrings } from "@/lib/bac-tools/strings";
import { getCurrentProfile } from "@/lib/auth";
import { BacCalculator } from "@/components/bac-tools/bac-calculator";
import { calculatorStrings } from "@/lib/bac-tools/calculator-strings";

export async function generateMetadata({ params }: PageProps<"/[locale]/bac-tools/calculator">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const c = calculatorStrings(locale);
  return { title: c.title, description: c.lead };
}

export default async function CalculatorPage({ params }: PageProps<"/[locale]/bac-tools/calculator">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = bacToolsStrings(locale);
  const c = calculatorStrings(locale);
  const profile = await getCurrentProfile();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 md:py-14">
      <nav className="mb-4 text-sm">
        <Link href={`/${locale}/bac-tools`} className="font-medium text-navy-800 hover:text-crimson-600">
          <span aria-hidden className="inline-block rtl:-scale-x-100">←</span> {t.hubTitle}
        </Link>
      </nav>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">{c.title}</h1>
      <p className="mt-3 max-w-3xl text-lg leading-relaxed text-muted">{c.lead}</p>

      <div className="mt-8">
        <BacCalculator locale={locale} />
      </div>

      {!profile && (
        <section className="mt-10 flex flex-col items-start gap-4 rounded-[var(--radius-card)] bg-navy-800 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="text-xl font-semibold">{t.ctaTitle}</h2>
            <p className="mt-1 text-white/80">{t.ctaBody}</p>
          </div>
          <Link
            href={`/${locale}/signup`}
            className="shrink-0 rounded-full bg-crimson-600 px-6 py-3 font-semibold text-white shadow-card hover:bg-crimson-700"
          >
            {t.ctaButton}
          </Link>
        </section>
      )}
    </div>
  );
}
