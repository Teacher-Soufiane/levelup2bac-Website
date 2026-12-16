import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { listSubjects, subjectStyles } from "@/lib/courses";
import { formatDuration, getProgressReport } from "@/lib/quiz";
import { accessOf, isListed } from "@/lib/course-settings";
import { courseImageUrl } from "@/lib/course-page";
import { CourseCard } from "@/components/course/course-card";
import { getMyEnrollments, getStartingPrices } from "@/lib/enrollment";
import { getNextLive, liveState } from "@/lib/live/data";
import { liveStrings } from "@/lib/live/strings";
import { liveTime, liveWhen } from "@/lib/live/links";
import { bacToolsStrings } from "@/lib/bac-tools/strings";
import { getTourSettings, tourTextsFor } from "@/lib/tour/data";
import { tourStrings } from "@/lib/tour/strings";
import { WelcomeTour, type TourStepView } from "@/components/tour/welcome-tour";

export async function generateMetadata({ params }: PageProps<"/[locale]/dashboard">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.dashboard } : {};
}

export default async function DashboardPage({ params }: PageProps<"/[locale]/dashboard">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const dict = getDictionary(locale);
  const t = dict.dashboard;
  const firstName = profile.full_name.split(" ")[0] || profile.email;
  const subjects = profile.is_active || profile.role === "admin" ? await listSubjects() : [];
  // Admins see drafts in the admin area; the dashboard shows what students see.
  // Private courses are reached by their link only.
  const visible = subjects.filter((s) => s.is_published && isListed(accessOf(s)));
  const [[report, prices, enrolledIn], nextLive, tour] = await Promise.all([
    visible.length
      ? Promise.all([getProgressReport(profile.id), getStartingPrices(), getMyEnrollments(profile.id)])
      : Promise.resolve([null, new Map(), new Set<string>()] as const),
    getNextLive(),
    getTourSettings(),
  ]);
  const lt = liveStrings(locale);
  const liveNow = nextLive ? liveState(nextLive) === "live" : false;
  const totals = report?.totals;
  const overall = totals?.lessons ? Math.round((totals.completed / totals.lessons) * 100) : 0;
  const bt = bacToolsStrings(locale);

  // Welcome tour: opens by itself for a student who hasn't paid for a course yet.
  const paid = [...enrolledIn].some((id) => prices.has(id));
  const offerCourse = visible.find((s) => prices.has(s.id) && accessOf(s) !== "coming_soon") ?? null;
  const tourCourse = offerCourse ?? visible[0] ?? null;
  const tt = tourStrings(locale);
  const tourTexts = tourTextsFor(tour, locale);
  const tourLinks: Record<TourStepView["key"], string | undefined> = {
    lessons: tourCourse ? `/${locale}/courses/${tourCourse.id}` : undefined,
    games: `/${locale}/games`,
    exams: `/${locale}/bac-tools/exams`,
    live: `/${locale}/live`,
    tools: `/${locale}/bac-tools`,
    offer: offerCourse ? `/${locale}/courses/${offerCourse.id}` : undefined,
  };
  const tourSteps: TourStepView[] = (["lessons", "games", "exams", "live", "tools", "offer"] as const)
    .filter((k) => (k === "offer" ? !paid && offerCourse : true))
    .map((k) => ({
      key: k,
      ...tourTexts.steps[k],
      href: tourLinks[k],
      enrollHref:
        k === "offer" && offerCourse ? `/${locale}/courses/${offerCourse.id}/enroll${tour.coupon ? `?coupon=${encodeURIComponent(tour.coupon)}` : ""}` : undefined,
    }));
  const tourAuto = tour.isActive && !paid && profile.role !== "admin";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
            {t.hello}
            {locale === "ar" ? "، " : ", "}
            {firstName}
          </h1>
          <p className="mt-1 text-muted">{t.lead}</p>
        </div>
        <div className="flex items-center gap-2">
          {(tour.isActive || profile.role === "admin") && (
            <WelcomeTour
              steps={tourSteps}
              heading={tourTexts.heading}
              autoStart={tourAuto}
              version={tour.version}
              labels={{
                replay: tt.replay,
                replayLabel: tt.replayLabel,
                next: tt.next,
                back: tt.back,
                skip: tt.skip,
                done: tt.done,
                open: tt.open,
                tryFree: tt.tryFree,
                enroll: tt.enroll,
                stepOf: tt.step,
              }}
            />
          )}
          <span className="rounded-full bg-gold-100 px-3 py-1 text-sm font-medium text-navy-900">{t.role[profile.role]}</span>
        </div>
      </div>

      {!profile.is_active && profile.role !== "admin" && (
        <p role="alert" className="mt-6 rounded-xl border border-crimson-600/25 bg-crimson-50 px-4 py-3 text-crimson-700">
          {t.inactive}
        </p>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section>
          <h2 className="mb-4 text-lg font-semibold text-navy-900">{t.coursesTitle}</h2>
          {visible.length === 0 ? (
            <div className="rounded-[var(--radius-card)] border border-dashed border-line bg-white px-5 py-10 text-center text-muted">
              {t.coursesEmpty}
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {visible.map((s) => (
                <li key={s.id} data-tour={s.id === tourCourse?.id ? (s.id === offerCourse?.id ? "lessons offer" : "lessons") : undefined}>
                  <Link href={`/${locale}/courses/${s.id}`} className="group block h-full transition hover:-translate-y-0.5" data-access={accessOf(s)}>
                    <CourseCard
                      title={s.title}
                      description={s.description}
                      color={s.color}
                      imageUrl={courseImageUrl(s.card_image)}
                      badge={accessOf(s) === "coming_soon" || accessOf(s) === "closed" ? dict.courseSettings.badges[accessOf(s)] : null}
                    >
                      <span className="mt-6 flex items-center gap-2 text-xs font-medium">
                        {/* No price on the card: the student opens the course and sees the offer there. */}
                        {prices.get(s.id) && !enrolledIn.has(s.id) && profile.role !== "admin" ? null : accessOf(s) !== "coming_soon" && (
                          <>
                            <span className={`rounded-full px-2.5 py-1 ${subjectStyles[s.color].chip}`}>
                              {s.unitCount} {t.units}
                            </span>
                            <span className={`rounded-full px-2.5 py-1 ${subjectStyles[s.color].chip}`}>
                              {s.lessonCount} {t.lessons}
                            </span>
                          </>
                        )}
                        <span className="ms-auto text-sm font-semibold">
                          {t.open} <span aria-hidden className="inline-block transition group-hover:translate-x-0.5 rtl:rotate-180">→</span>
                        </span>
                      </span>
                    </CourseCard>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <div className="space-y-6">
          <Link
            href={`/${locale}/live`}
            data-tour="live"
            className="dashboard-live group block rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5"
          >
            <span className="flex items-center gap-2 text-lg font-semibold text-navy-900">
              <span className="relative flex h-3 w-3">
                {liveNow && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson-500 opacity-75" />}
                <span className="relative inline-flex h-3 w-3 rounded-full bg-crimson-600" />
              </span>
              {lt.title}
              {liveNow && <span className="rounded-full bg-crimson-600 px-2 py-0.5 text-[11px] font-bold text-white">{lt.liveNow}</span>}
              <span aria-hidden className="ms-auto inline-block text-muted transition group-hover:translate-x-0.5 rtl:rotate-180">→</span>
            </span>
            {nextLive ? (
              <span className="mt-2 block">
                {!liveNow && <span className="block text-xs font-semibold text-crimson-600">{lt.next}</span>}
                <span className="block font-medium text-ink" dir="auto">{nextLive.title}</span>
                <span className="block text-sm text-muted">
                  {liveWhen(nextLive.starts_at, locale)} · <span dir="ltr">{liveTime(nextLive.starts_at)}</span>
                </span>
              </span>
            ) : (
              <span className="mt-1 block text-sm text-muted">
                {lt.dashLead} {lt.dashNone}
              </span>
            )}
          </Link>
          <Link
            href={`/${locale}/games`}
            data-tour="games"
            className="group block rounded-[var(--radius-card)] bg-[linear-gradient(135deg,#112c73,#0a1a47)] p-6 text-white shadow-card transition hover:-translate-y-0.5"
          >
            <span className="text-xs font-black tracking-[0.2em] text-gold-300" dir="ltr">
              LEARN. PLAY. LEVEL UP.
            </span>
            <span className="mt-1 flex items-center gap-2 text-lg font-semibold">
              🏝️ {dict.nav.gameZone}
              <span aria-hidden className="ms-auto inline-block transition group-hover:translate-x-0.5 rtl:rotate-180">→</span>
            </span>
            <span className="mt-1 block text-sm text-white/75">{dict.nav.gameZoneLead}</span>
          </Link>
          <Link
            href={`/${locale}/bac-tools/exams`}
            data-tour="exams"
            className="dashboard-exams group block rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card transition hover:-translate-y-0.5"
          >
            <span className="flex items-center gap-2 text-lg font-semibold text-navy-900">
              📝 {bt.examsTitle}
              <span aria-hidden className="ms-auto inline-block text-muted transition group-hover:translate-x-0.5 rtl:rotate-180">→</span>
            </span>
            <span className="mt-1 block text-sm text-muted">{bt.examsCount}</span>
          </Link>
          <section className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="text-lg font-semibold text-navy-900">{t.progressTitle}</h2>
            {!report || !totals || totals.started === 0 ? (
              <p className="mt-4 rounded-xl border border-dashed border-line bg-paper px-5 py-6 text-center text-sm text-muted">{t.progressEmpty}</p>
            ) : (
              <div className="dashboard-progress mt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted">{dict.progress.overall}</span>
                  <span className="font-display text-3xl font-semibold text-navy-900">{overall}%</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-label={dict.progress.overall} aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full rounded-full bg-crimson-600" style={{ width: `${overall}%` }} />
                </div>
                <p className="mt-2 text-sm text-muted">
                  {totals.completed}/{totals.lessons} {dict.progress.lessonsDone} · {formatDuration(totals.watchedSeconds, locale)} {dict.progress.watched}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {report.subjects.map((s) => (
                    <li key={s.id}>
                      <div className="flex justify-between text-sm">
                        <span className="truncate font-medium text-navy-900">{s.title}</span>
                        <span className="text-muted" dir="ltr">
                          {s.completed}/{s.lessons.length}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
                        <div className={`h-full rounded-full ${subjectStyles[s.color].bar}`} style={{ width: `${(s.completed / s.lessons.length) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <Link href={`/${locale}/progress`} className="mt-4 inline-block text-sm font-semibold text-navy-800 hover:underline">
              {dict.progress.viewAll} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
            </Link>
          </section>
          <section className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="text-lg font-semibold text-navy-900">{t.profileTitle}</h2>
            <p className="mt-3 text-sm font-medium">{profile.full_name}</p>
            <p className="text-sm text-muted" dir="ltr">
              {profile.email}
            </p>
            {profile.role !== "admin" && (
              <Link href={`/${locale}/devices`} className="my-devices-link mt-4 inline-block text-sm font-semibold text-navy-800 hover:text-crimson-600">
                {dict.devices.link} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
              </Link>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
