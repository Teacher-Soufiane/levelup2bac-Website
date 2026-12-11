import { StorageImage } from "@/components/storage-image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { canOpenCourse, courseLocks, addLockedPreviews, getSubjectTree, subjectStyles } from "@/lib/courses";
import { EnrollGate } from "@/components/course/enroll-gate";
import { accessOf } from "@/lib/course-settings";
import { getMyCourseStatus, getPaymentSettings, getPricingOptions } from "@/lib/enrollment";
import { includedItems, offerCoupon } from "@/lib/offer";
import { EnrollBox } from "@/components/course/enroll-box";
import { CertificateBox } from "@/components/course/certificate-box";
import { UnitBadgeRow, unitBadges } from "@/components/course/unit-badges";
import { getCertificateSettings, getCourseCompletion, getMyCertificateCode } from "@/lib/certificates";
import { getCoursePolicy, neededForCertificate } from "@/lib/emails/data";
import { emailStrings } from "@/lib/emails/strings";
import { LockGlyph } from "@/components/activity-icon";
import { getMyLessonStatuses } from "@/lib/quiz";
import { OutlineIcon } from "@/components/activity-icon";
import { ActivityMeta } from "@/components/activity-meta";
import { UnitGrid } from "@/components/course/unit-grid";
import { UnitsView } from "@/components/course/units-view";
import { SPACER_HEIGHT, courseImageUrl, defaultSections, parseSections } from "@/lib/course-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/courses/[subjectId]">): Promise<Metadata> {
  const { subjectId } = await params;
  const subject = await getSubjectTree(subjectId);
  return { title: subject?.title };
}

export default async function SubjectPage({ params, searchParams }: PageProps<"/[locale]/courses/[subjectId]">) {
  const { locale, subjectId } = await params;
  const justSent = (await searchParams).enroll === "sent";
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const [subject, statuses] = await Promise.all([getSubjectTree(subjectId), getMyLessonStatuses(profile.id)]);
  if (!subject) notFound();
  const dict = getDictionary(locale);
  const t = dict.courses;
  const style = subjectStyles[subject.color];
  const ts = dict.courseSettings;
  const access = accessOf(subject);
  const canOpen = profile.role === "admin" || (await canOpenCourse(subject));
  const locks = courseLocks(subject, statuses, profile.role === "admin");
  // Paid course: pricing options and the student's enrollment.
  const options = await getPricingOptions(subject.id);
  const isAdmin = profile.role === "admin";
  const enrollment = options.length && !isAdmin ? await getMyCourseStatus(subject.id, profile.id) : null;
  const paywall = Boolean(enrollment && !enrollment.enrolled && (access === "public" || access === "private"));
  // Locked units still show their activities (title, picture) with a lock.
  const gated = paywall ? await addLockedPreviews(subject) : new Set<string>();
  const lockedUnitNote = (
    <p className="unit-locked mt-3 flex items-center gap-2 rounded-xl border border-dashed border-line bg-white px-4 py-3 text-sm font-medium text-muted">
      <LockGlyph className="h-4 w-4" />
      {dict.enroll.locked}
    </p>
  );
  const lessonCount = subject.units.reduce((n, u) => n + u.lessons.length, 0);
  let enrollBox: React.ReactNode = null;
  let gate: React.ReactNode = null;
  if (paywall && enrollment) {
    const [dealList, certificate, paySettings] = await Promise.all([
      Promise.all(options.map((o) => offerCoupon(subject.id, o))),
      getCertificateSettings(subject.id),
      getPaymentSettings(),
    ]);
    enrollBox = (
      <EnrollBox
        locale={locale}
        subjectId={subject.id}
        options={options}
        deals={Object.fromEntries(options.map((o, i) => [o.id, dealList[i]]))}
        included={includedItems(subject, options[0], Boolean(certificate?.enabled), dict.enroll)}
        methods={paySettings.methods}
        status={enrollment}
        dict={dict}
      />
    );
    const deal = dealList[0];
    gate = (
      <EnrollGate
        title={dict.enroll.gateTitle}
        body={enrollment.lastPayment?.status === "pending" ? (enrollment.lastPayment.method === "cod" ? dict.enroll.pendingCod : dict.enroll.pending) : dict.enroll.gateBody}
        cta={enrollment.lastPayment?.status === "pending" ? null : dict.enroll.enrollNow}
        href={`/${locale}/courses/${subject.id}/enroll?option=${options[0].id}${deal ? `&coupon=${encodeURIComponent(deal.code)}` : ""}`}
        closeLabel={dict.activities.close}
      />
    );
  }

  // Unit badges and the end-of-course certificate.
  const showProgress = canOpen && !paywall;
  // Shown to everyone signed in: grey until earned, so students see what's ahead.
  const badges = unitBadges(subject.units, statuses);
  const certSettings = showProgress ? await getCertificateSettings(subject.id) : null;
  const [completion, certCode, policy] = certSettings?.enabled
    ? await Promise.all([getCourseCompletion(subject.id), getMyCertificateCode(subject.id, profile.id), getCoursePolicy(subject.id)])
    : [null, null, null];
  const tp = emailStrings(locale);
  const accessUntil =
    enrollment?.enrolled && enrollment.expiresAt
      ? tp.accessUntil.replace(
          "{date}",
          new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "long", timeZone: "Africa/Casablanca" }).format(new Date(enrollment.expiresAt)),
        )
      : null;
  const rewards = (
    <>
      {certSettings?.enabled && completion && completion.total > 0 && (
        <CertificateBox
          locale={locale}
          subjectId={subject.id}
          code={certCode}
          done={completion.done}
          total={completion.total}
          needed={neededForCertificate(completion.total, policy?.completionPercent ?? 100)}
          progressPct={tp.certProgressPct}
          t={dict.certificates}
        />
      )}
    </>
  );
  const badgeRow = badges.length ? <UnitBadgeRow badges={badges} t={dict.badges} /> : null;

  const sections = parseSections(subject.page_sections, subject.id) ?? defaultSections();
  const hasHero = sections.some((sec) => sec.type === "hero");
  const wide = sections.some((sec) => sec.type !== "hero" && (sec.type !== "units" || sec.display === "grid"));

  const heroBlock = (
    <section className={`${style.card} relative overflow-hidden`}>
      <div aria-hidden className="steps-motif absolute -bottom-4 end-4 h-28 w-36 opacity-20 mix-blend-luminosity sm:end-12" />
      <div className={`relative mx-auto ${wide ? "max-w-6xl" : "max-w-4xl"} px-4 pb-10 pt-8 sm:px-6`}>
        <Link href={`/${locale}/dashboard`} className="text-sm opacity-80 hover:opacity-100">
          <span aria-hidden className="inline-block rtl:rotate-180">
            ←
          </span>{" "}
          {t.back}
        </Link>
        <h1 className="bidi-plain mt-4 font-display text-4xl font-semibold sm:text-5xl">{subject.title}</h1>
        {subject.description && <p className="bidi-plain mt-3 max-w-2xl text-lg opacity-90">{subject.description}</p>}
        <p className="mt-5 flex gap-2 text-sm font-medium">
          <span className={`rounded-full px-3 py-1 ${style.chip}`}>
            {subject.units.length} {t.units}
          </span>
          <span className={`rounded-full px-3 py-1 ${style.chip}`}>
            {lessonCount} {t.lessons}
          </span>
          {accessUntil && <span className={`access-until rounded-full px-3 py-1 ${style.chip}`}>⏳ {accessUntil}</span>}
        </p>
      </div>
    </section>
  );

  const unitList = (
    <div>
      {subject.units.length === 0 && <p className="text-center text-muted">{t.empty}</p>}
      <ol className="space-y-8">
        {subject.units.map((unit, ui) => (
          <li key={unit.id}>
            <h2 className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-xl font-semibold text-navy-900">
              <span className="font-display text-4xl leading-none text-crimson-600">{String(ui + 1).padStart(2, "0")}</span>
              <span className="min-w-0 flex-1">{unit.title}</span>
              {unit.is_free && (
                <span className="unit-free rounded-full bg-gold-100 px-3 py-0.5 text-xs font-semibold text-navy-900 ring-1 ring-gold-400/60">
                  ★ {dict.activities.free}
                </span>
              )}
            </h2>
            {unit.lessons.length === 0 ? (
              paywall && !unit.is_free ? (
                lockedUnitNote
              ) : (
                <p className="mt-3 text-sm text-muted">{t.empty}</p>
              )
            ) : (
              <ol className="mt-4 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
                {unit.lessons.map((lesson) => {
                  const status = statuses.get(lesson.id);
                  const lock = locks.get(lesson.id) || gated.has(lesson.id);
                  const isGated = gated.has(lesson.id);
                  return (
                    <li key={lesson.id} className="border-b border-line last:border-0" data-activity={lesson.kind}>
                      <Link
                        href={isGated ? "#enroll-title" : `/${locale}/lessons/${lesson.id}`}
                        data-enroll-gate={isGated ? "" : undefined}
                        className={`group flex items-center gap-4 px-5 py-3.5 transition hover:bg-paper ${isGated ? "gated-lesson" : ""}`}
                      >
                        <span className="transition group-hover:scale-105">
                          <OutlineIcon kind={lesson.kind} topic={lesson.shownTopic} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block font-medium text-navy-900">
                            {lesson.title}
                            <ActivityMeta lesson={lesson} ta={dict.activities} />
                          </span>
                          <span className="block truncate text-xs text-muted">
                            {lesson.summary ||
                              (lesson.shownTopic
                                ? `${dict.activities.topics[lesson.shownTopic]} · ${dict.activities.kinds[lesson.kind].name}`
                                : dict.activities.kinds[lesson.kind].name)}
                          </span>
                        </span>
                        {status === "completed" ? (
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white"
                            title={dict.progress.completed}
                            data-done="true"
                          >
                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                              <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
                            </svg>
                            <span className="sr-only">{dict.progress.completed}</span>
                          </span>
                        ) : status === "in_progress" ? (
                          <span
                            className="h-6 w-6 shrink-0 rounded-full border-[3px] border-gold-400 border-e-line"
                            title={dict.progress.inProgress}
                            aria-label={dict.progress.inProgress}
                          />
                        ) : lock ? (
                          <span className="activity-locked flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-paper-deep text-muted" title={ts.student.locked}>
                            <LockGlyph className="h-3.5 w-3.5" />
                            <span className="sr-only">{ts.student.locked}</span>
                          </span>
                        ) : (
                          <span aria-hidden className="text-muted rtl:rotate-180">
                            →
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ol>
            )}
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className="course-page pb-12">
      {!hasHero && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <Link href={`/${locale}/dashboard`} className="text-sm text-muted hover:text-navy-800">
            <span aria-hidden className="inline-block rtl:rotate-180">
              ←
            </span>{" "}
            {t.back}
          </Link>
          <h1 className="sr-only">{subject.title}</h1>
        </div>
      )}
      {justSent && enrollment?.lastPayment?.status === "pending" && (
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
          <p role="status" className="enroll-sent rounded-2xl bg-teal-50 px-5 py-4 font-medium text-teal-800">
            {enrollment.lastPayment.method === "cod" ? dict.enroll.codDone : dict.enroll.pending}
          </p>
        </div>
      )}
      {sections.map((sec) => {
        if (sec.type === "hero") return <div key={sec.id}>{heroBlock}</div>;
        if (sec.type === "banner") {
          const url = courseImageUrl(sec.image);
          if (!url) return null;
          return (
            <div key={sec.id} className="course-banner mx-auto max-w-6xl px-4 pt-8 sm:px-6">
              <StorageImage src={url} alt={sec.alt} width={1600} height={500} sizes="(min-width: 1200px) 1152px, 100vw" priority className="block h-auto w-full rounded-3xl shadow-card" />
            </div>
          );
        }
        if (sec.type === "spacer") return <div key={sec.id} aria-hidden className="course-spacer" style={{ height: SPACER_HEIGHT[sec.size] }} />;
        if (sec.type === "text") {
          if (!sec.title && !sec.body) return null;
          return (
            <div key={sec.id} className="course-text mx-auto max-w-6xl px-4 pt-10 sm:px-6 [&>*]:max-w-3xl">
              {sec.title && (
                <h2 className="font-display text-3xl font-semibold text-navy-900" dir="auto">
                  {sec.title}
                </h2>
              )}
              {sec.body && (
                <p className="mt-3 whitespace-pre-line text-lg leading-relaxed text-ink" dir="auto">
                  {sec.body}
                </p>
              )}
            </div>
          );
        }
        if (!canOpen && !paywall)
          return (
            <div key={sec.id} className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
              <div className="course-closed flex items-start gap-3 rounded-2xl border border-gold-400 bg-gold-100 px-5 py-4 text-navy-900" data-access={access}>
                <LockGlyph className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="font-medium">{access === "coming_soon" ? ts.student.comingSoon : ts.student.closed}</p>
              </div>
              {subject.units.length > 0 && (
                <ol className="mt-8 space-y-3">
                  {subject.units.map((unit, ui) => (
                    <li key={unit.id} className="flex items-baseline gap-4 rounded-2xl border border-line bg-white px-5 py-4 shadow-card">
                      <span className="font-display text-3xl leading-none text-crimson-600">{String(ui + 1).padStart(2, "0")}</span>
                      <span className="text-lg font-semibold text-navy-900" dir="auto">
                        {unit.title}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          );
        return (
          <div key={sec.id}>
            {enrollBox}
            {gate}
            <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
            {rewards}
            {subject.units.length === 0 ? (
              <p className="text-center text-muted">{t.empty}</p>
            ) : (
              <UnitsView
                extra={badgeRow}
                initial={sec.display}
                storageKey={`lu2b-units-view-${subject.id}`}
                labels={{ viewAs: t.viewAs, grid: t.viewGrid, list: t.viewList }}
                list={unitList}
                grid={
                  <div className="grid gap-12">
                    {subject.units.map((unit, ui) => (
                      <UnitGrid key={unit.id} unit={unit} index={ui} locale={locale} statuses={statuses} locks={locks} lockedNote={paywall && !unit.is_free ? lockedUnitNote : null} gated={gated} dict={dict} />
                    ))}
                  </div>
                }
              />
            )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
