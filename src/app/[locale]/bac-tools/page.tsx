import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { bacToolsStrings } from "@/lib/bac-tools/strings";

export async function generateMetadata({ params }: PageProps<"/[locale]/bac-tools">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = bacToolsStrings(locale);
  return { title: t.hubTitle, description: t.hubLead };
}

const icons = {
  exams: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M14 3v5h5M9 13l2 2 4-4" />
    </svg>
  ),
  calculator: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" />
      <path d="M8.5 6.5h7M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" />
    </svg>
  ),
  orientation: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5z" />
    </svg>
  ),
};

export default async function BacToolsPage({ params }: PageProps<"/[locale]/bac-tools">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = bacToolsStrings(locale);

  const cards = [
    { key: "orientation" as const, href: `/${locale}/bac-tools/orientation`, tone: "bg-crimson-600 text-white" },
    { key: "calculator" as const, href: `/${locale}/bac-tools/calculator`, tone: "bg-gold-400 text-navy-900" },
    { key: "exams" as const, href: `/${locale}/bac-tools/exams` as string | null, tone: "bg-navy-800 text-white" },
  ];

  return (
    <div className="paper-grain">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-crimson-600/20 bg-crimson-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-crimson-700">
          <span className="h-1.5 w-1.5 rounded-full bg-crimson-600" aria-hidden />
          {t.hubEyebrow}
        </p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-navy-900 sm:text-4xl">{t.hubTitle}</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">{t.hubLead}</p>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {cards.map(({ key, href, tone }) => {
            const body = (
              <>
                <div className="flex items-center justify-between">
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${tone}`}>{icons[key]}</span>
                  {!href && (
                    <span className="rounded-full bg-paper-deep px-2.5 py-1 text-xs font-semibold text-muted">{t.soon}</span>
                  )}
                </div>
                <h2 className="mt-4 text-lg font-semibold text-navy-900">{t.cards[key].title}</h2>
                <p className="mt-2 leading-relaxed text-muted">{t.cards[key].body}</p>
                {href && (
                  <span className="mt-5 inline-flex items-center gap-1.5 font-semibold text-crimson-600">
                    {t.open}
                    <span aria-hidden className="rtl:-scale-x-100">→</span>
                  </span>
                )}
              </>
            );
            return href ? (
              <Link
                key={key}
                href={href}
                className="flex flex-col rounded-[var(--radius-card)] border-2 border-crimson-600/30 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:border-crimson-600/60"
              >
                {body}
              </Link>
            ) : (
              <div key={key} aria-disabled className="flex flex-col rounded-[var(--radius-card)] border border-line bg-white/70 p-6 opacity-80">
                {body}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
