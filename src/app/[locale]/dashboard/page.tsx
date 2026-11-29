import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";

export async function generateMetadata({ params }: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.dashboard } : {};
}

function EmptyPanel({ title, body, accent }: { title: string; body: string; accent: string }) {
  return (
    <section className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
      <div className="flex items-center gap-3">
        <span className={`h-8 w-1.5 rounded-full ${accent}`} aria-hidden />
        <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
      </div>
      <div className="mt-5 rounded-xl border border-dashed border-line bg-paper px-5 py-8 text-center text-muted">
        {body}
      </div>
    </section>
  );
}

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const t = getDictionary(locale).dashboard;
  const firstName = profile.full_name.split(" ")[0] || profile.email;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
            {t.hello}, {firstName}
          </h1>
          <p className="mt-1 text-muted">{t.lead}</p>
        </div>
        <span className="rounded-full bg-gold-100 px-3 py-1 text-sm font-medium text-navy-900">
          {t.role[profile.role]}
        </span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <EmptyPanel title={t.coursesTitle} body={t.coursesEmpty} accent="bg-navy-800" />
        <div className="space-y-6">
          <EmptyPanel title={t.progressTitle} body={t.progressEmpty} accent="bg-crimson-600" />
          <section className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="text-lg font-semibold text-navy-900">{t.profileTitle}</h2>
            <dl className="mt-3 space-y-1 text-sm">
              <dd className="font-medium">{profile.full_name}</dd>
              <dd className="text-muted" dir="ltr">
                {profile.email}
              </dd>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
