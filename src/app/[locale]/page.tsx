import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { bacToolsStrings } from "@/lib/bac-tools/strings";

const featureIcons = [
  // play with a question mark: interactive video
  <svg key="v" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden>
    <rect x="2.5" y="4.5" width="19" height="13" rx="2.5" />
    <path d="M10 8.5v5l4-2.5-4-2.5Z" fill="currentColor" stroke="none" />
    <path d="M7 21h10" strokeLinecap="round" />
  </svg>,
  // stacked layers: subjects > units > lessons
  <svg key="l" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden>
    <path d="m12 3 9 5-9 5-9-5 9-5Z" strokeLinejoin="round" />
    <path d="m3 13 9 5 9-5" strokeLinejoin="round" />
  </svg>,
  // rising bars: progress
  <svg key="p" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6" aria-hidden>
    <path d="M4 20V14M10 20V10M16 20V6M22 20H2" strokeLinecap="round" />
    <path d="m15 3 3 0 0 3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
];

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const tools = bacToolsStrings(locale);

  return (
    <>
      {/* Hero */}
      <section className="paper-grain relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:pb-24 md:pt-20">
          <div className="rise-in">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-crimson-600/20 bg-crimson-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-crimson-700">
              <span className="h-1.5 w-1.5 rounded-full bg-crimson-600" aria-hidden />
              {t.home.eyebrow}
            </p>
            <h1 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
              {t.home.title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{t.home.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/signup`}
                className="rounded-full bg-crimson-600 px-6 py-3 font-semibold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-crimson-700"
              >
                {t.home.ctaPrimary}
              </Link>
              <Link
                href={`/${locale}/login`}
                className="rounded-full border border-navy-800/20 bg-white px-6 py-3 font-semibold text-navy-800 transition hover:border-navy-800/40"
              >
                {t.home.ctaSecondary}
              </Link>
            </div>
          </div>

          <div className="rise-in-delay relative mx-auto w-full max-w-sm">
            <div aria-hidden className="steps-motif absolute -bottom-6 -end-6 h-40 w-40 rounded-xl opacity-90" />
            <div className="hero-logo relative rounded-[2rem] border border-line bg-white p-8 shadow-card">
              <Image
                src="/brand/logo.png"
                alt="Level UP 2BAC"
                width={500}
                height={500}
                priority
                className="mx-auto h-auto w-full max-w-[18rem]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">{t.home.featuresTitle}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {t.home.features.map((f, i) => (
              <article key={f.title} className="rounded-[var(--radius-card)] border border-line bg-paper p-6">
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl ${
                    ["bg-navy-800 text-white", "bg-gold-400 text-navy-900", "bg-crimson-600 text-white"][i]
                  }`}
                >
                  {featureIcons[i]}
                </div>
                <h3 className="text-lg font-semibold text-navy-900">{f.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Bac tools: free post-bac guidance */}
      <section className="mx-auto max-w-6xl px-4 pt-16 sm:px-6">
        <div className="relative overflow-hidden rounded-[2rem] border-2 border-crimson-600/25 bg-white p-8 shadow-card sm:p-10">
          <div aria-hidden className="steps-motif absolute -bottom-4 -end-4 h-24 w-24 rounded-lg opacity-25" />
          <p className="text-sm font-semibold uppercase tracking-wider text-crimson-600">{tools.hubTitle} · {tools.hubEyebrow}</p>
          <h2 className="mt-2 font-display text-2xl font-semibold text-navy-900 sm:text-3xl">{tools.homeTitle}</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">{tools.homeBody}</p>
          <Link
            href={`/${locale}/bac-tools/orientation`}
            className="mt-6 inline-flex rounded-full bg-crimson-600 px-6 py-3 font-semibold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-crimson-700"
          >
            {tools.homeCta}
          </Link>
        </div>
      </section>

      {/* Teacher */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center gap-8 rounded-[2rem] border border-line bg-white p-8 shadow-card sm:flex-row sm:p-10">
          <Image
            src="/brand/teacher.png"
            alt="Teacher Soufiane"
            width={500}
            height={500}
            className="h-44 w-44 shrink-0 sm:h-52 sm:w-52"
          />
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-crimson-600">{t.home.teacherTitle}</p>
            <p className="mt-3 font-display text-2xl leading-snug text-navy-900 sm:text-3xl">{t.home.teacherBody}</p>
          </div>
        </div>
      </section>
    </>
  );
}
