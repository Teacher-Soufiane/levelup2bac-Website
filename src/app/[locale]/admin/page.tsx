import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { PERIODS, SCHOOL_TZ, getDashboardData, isPeriod, type EventKind } from "@/lib/admin-stats";
import { TrendChart } from "@/components/admin/trend-chart";
import { ghostBtn, primaryBtn } from "@/components/admin/controls";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).adminDashboard.title } : {};
}

const ICONS = {
  students: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm10 8v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.15a3.5 3.5 0 0 1 0 6.7",
  paying: "M4 7h16v10H4zM4 10h16M8 14h3",
  sales: "M6 8h12l-1 12H7L6 8Zm3 0V6a3 3 0 0 1 6 0v2",
  time: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2",
  courses: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Zm0 14a2 2 0 0 1 2-2h11",
};

export default async function AdminDashboard({ params, searchParams }: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const period = isPeriod(sp.period) ? sp.period : "7d";
  const dict = getDictionary(locale);
  const t = dict.adminDashboard;
  const data = await getDashboardData(period);

  const tag = locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB";
  const currency = locale === "ar" ? "درهم" : "MAD";
  const nf = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 });
  const shortDate = new Intl.DateTimeFormat(tag, data.monthly ? { month: "short", timeZone: "UTC" } : { day: "numeric", month: "short", timeZone: "UTC" });
  const longDate = new Intl.DateTimeFormat(tag, data.monthly ? { month: "long", year: "numeric", timeZone: "UTC" } : { dateStyle: "full", timeZone: "UTC" });
  const asDate = (s: string) => new Date(`${s}T12:00:00Z`);
  const rtf = new Intl.RelativeTimeFormat(tag, { numeric: "auto" });
  const ago = (iso: string) => {
    const s = (new Date(iso).getTime() - data.now) / 1000;
    const abs = Math.abs(s);
    if (abs < 60) return rtf.format(Math.round(s), "second");
    if (abs < 3600) return rtf.format(Math.round(s / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(s / 3600), "hour");
    if (abs < 86400 * 30) return rtf.format(Math.round(s / 86400), "day");
    return new Intl.DateTimeFormat(tag, { dateStyle: "medium", timeZone: SCHOOL_TZ }).format(new Date(iso));
  };
  const eventText: Record<EventKind, string> = {
    signup: t.eSignup,
    enrolled: t.eEnrolled,
    paymentPending: t.ePaymentPending,
    paymentApproved: t.ePaymentApproved,
    completed: t.eCompleted,
    certificate: t.eCertificate,
    quiz: t.eQuiz,
  };
  const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
  const conversion = data.totals.students ? Math.round((data.totals.paying / data.totals.students) * 100) : 0;
  const tiles = [
    { key: "students", label: t.students, value: nf.format(data.totals.students), sub: "", icon: ICONS.students },
    { key: "paying", label: t.paying, value: nf.format(data.totals.paying), sub: `${conversion}%`, icon: ICONS.paying },
    { key: "sales30", label: t.sales30, value: nf.format(data.totals.sales30), sub: `${nf.format(data.totals.revenue30)} ${currency}`, icon: ICONS.sales },
    { key: "avg", label: t.avgTime, value: data.totals.avgMinutes === null ? "–" : nf.format(data.totals.avgMinutes), sub: data.totals.avgMinutes === null ? "" : `${t.minutes} ${t.perLearner}`, icon: ICONS.time },
    { key: "courses", label: t.courses, value: nf.format(data.totals.courses), sub: `${nf.format(data.totals.publishedCourses)} ${t.published}`, icon: ICONS.courses },
  ];
  const periodLabel = { "7d": t.p7d, "30d": t.p30d, "90d": t.p90d, "12m": t.p12m } as const;
  const studentHref = (id: string) => `/${locale}/admin/students/${id}`;

  return (
    <div className="admin-dashboard">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
          <p className="mt-1 text-muted">{t.lead}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/${locale}/admin/courses`} className={primaryBtn}>
            + {t.createCourse}
          </Link>
          <Link href={`/${locale}`} className={ghostBtn}>
            {t.previewHome}
          </Link>
        </div>
      </div>

      <section className={`${card} mt-6 grid gap-6 p-5 lg:grid-cols-[minmax(0,1fr)_20rem]`}>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-navy-900">{t.school}</h2>
            <nav className="period-picker flex flex-wrap gap-1 rounded-full bg-paper p-1 text-xs" aria-label={t.school}>
              {PERIODS.map((p) => (
                <Link
                  key={p}
                  href={p === "7d" ? `/${locale}/admin` : `/${locale}/admin?period=${p}`}
                  aria-current={p === period ? "true" : undefined}
                  scroll={false}
                  className={`rounded-full px-3 py-1.5 font-medium transition ${p === period ? "bg-white text-navy-900 shadow-sm" : "text-muted hover:text-navy-800"}`}
                >
                  {periodLabel[p]}
                </Link>
              ))}
            </nav>
          </div>
          <TrendChart
            key={period}
            locale={locale}
            currency={currency}
            emptyLabel={t.noData}
            tableLabel={t.table}
            labels={data.buckets.map((b) => shortDate.format(asDate(b.start)))}
            tooltipDates={data.buckets.map((b) => longDate.format(asDate(b.start)))}
            tabs={[
              { key: "signups", label: t.signups, values: data.series.signups },
              { key: "revenue", label: t.revenue, values: data.series.revenue, money: true },
              { key: "sales", label: t.sales, values: data.series.sales },
              { key: "learners", label: t.learners, values: data.series.learners },
            ]}
          />
        </div>
        <div className="dashboard-tiles grid grid-cols-2 content-start gap-3 sm:grid-cols-3 lg:grid-cols-2">
          {tiles.map((s) => (
            <div key={s.key} className={`tile-${s.key} rounded-2xl bg-paper px-4 py-3`}>
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-navy-700" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={s.icon} />
              </svg>
              <p className="mt-2 text-xs font-medium text-muted">{s.label}</p>
              <p className="font-display text-2xl font-semibold text-navy-900">{s.value}</p>
              {s.sub && <p className="text-xs text-muted">{s.sub}</p>}
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className={`${card} new-users p-5`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-navy-900">{t.newUsers}</h2>
            <Link href={`/${locale}/admin/students`} className="text-sm font-medium text-navy-700 hover:underline">
              {t.seeAll}
            </Link>
          </div>
          <ul className="mt-3 space-y-1">
            {data.newUsers.map((u) => (
              <li key={u.id}>
                <Link href={studentHref(u.id)} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-paper">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-800 font-semibold text-white" aria-hidden>
                    {(u.name || "?").charAt(0).toUpperCase()}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-navy-900"><bdi>{u.name}</bdi></span>
                    <span className="block text-xs text-muted">{ago(u.created_at)}</span>
                  </span>
                </Link>
              </li>
            ))}
            {data.newUsers.length === 0 && <li className="text-sm text-muted">{t.noEvents}</li>}
          </ul>
        </section>

        <section className={`${card} events-log p-5`}>
          <h2 className="text-lg font-semibold text-navy-900">{t.events}</h2>
          <ul className="mt-3 space-y-3">
            {data.events.map((e, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-crimson-600" aria-hidden />
                <span className="min-w-0 flex-1">
                  <Link href={studentHref(e.userId)} className="font-medium text-navy-900 hover:underline">
                    <bdi>{e.name}</bdi>
                  </Link>{" "}
                  <span className="text-muted">{eventText[e.kind]}</span>
                  {e.detail && <> <bdi className="text-ink">{e.detail}</bdi></>}
                  <span className="block text-xs text-muted">{ago(e.at)}</span>
                </span>
              </li>
            ))}
            {data.events.length === 0 && <li className="text-sm text-muted">{t.noEvents}</li>}
          </ul>
        </section>

        <section className={`${card} online-users p-5`}>
          <h2 className="text-lg font-semibold text-navy-900">
            {t.online} ({data.online.length})
          </h2>
          <p className="mt-0.5 text-xs text-muted">{t.onlineLead}</p>
          <ul className="mt-3 space-y-1">
            {data.online.map((u) => (
              <li key={u.id}>
                <Link href={studentHref(u.id)} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-paper">
                  <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-100 font-semibold text-navy-900" aria-hidden>
                    {(u.name || "?").charAt(0).toUpperCase()}
                    <span className="absolute -bottom-0.5 -end-0.5 h-3 w-3 rounded-full border-2 border-white bg-teal-600" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-navy-900"><bdi>{u.name}</bdi></span>
                    <span className="block truncate text-xs text-muted"><bdi>{u.detail}</bdi></span>
                  </span>
                </Link>
              </li>
            ))}
            {data.online.length === 0 && <li className="text-sm text-muted">{t.nobodyOnline}</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
