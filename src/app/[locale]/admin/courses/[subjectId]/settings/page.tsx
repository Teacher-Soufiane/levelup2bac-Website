import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getSubjectTree, SUBJECT_COLORS } from "@/lib/courses";
import { ACCESS_STATES, BACK_TARGETS, NAV_BAR_POSITIONS, NAVIGATION_MODES, accessOf, parsePlayer } from "@/lib/course-settings";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { CopyLink, CourseCardFields } from "@/components/admin/course-settings-fields";
import { dangerBtn, primaryBtn } from "@/components/admin/controls";
import { EnrolledStudents, PricingEditor, type EnrolledStudent } from "@/components/admin/pricing-editor";
import { getPricingOptions } from "@/lib/enrollment";
import { createClient } from "@/lib/supabase/server";
import { deleteSubject, revokeCertificate, updateCertificateSettings, updateCourseSettings } from "../../../actions";
import { getCertificateSettings, listCertificates } from "@/lib/certificates";
import { inputClass } from "@/components/admin/controls";
import { siteOrigin } from "@/lib/site-url";
import { getCoursePolicy } from "@/lib/emails/data";
import { emailStrings } from "@/lib/emails/strings";
import { updateCoursePolicy } from "../../../emails/actions";
import { DayMonthYear } from "@/components/admin/date-fields";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/courses/[subjectId]/settings">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).courseSettings.title } : {};
}

const section = "settings-section scroll-mt-6 rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const sectionHead = "border-b border-line px-5 py-4 sm:px-6";
const sectionBody = "p-5 sm:p-6";

function Choice({ name, value, checked, title, hint }: { name: string; value: string; checked: boolean; title: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl p-3 ring-1 ring-line transition hover:bg-paper has-[:checked]:bg-navy-50 has-[:checked]:ring-2 has-[:checked]:ring-navy-800">
      <input type="radio" name={name} value={value} defaultChecked={checked} className="mt-1 h-4 w-4 shrink-0 accent-navy-800" />
      <span className="min-w-0">
        <span className="block font-semibold text-navy-900">{title}</span>
        {hint && <span className="mt-0.5 block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  );
}

function Check({ name, checked, title, hint }: { name: string; checked: boolean; title: string; hint?: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 py-2">
      <input type="checkbox" name={name} defaultChecked={checked} className="mt-0.5 h-5 w-5 shrink-0 accent-navy-800" />
      <span className="min-w-0">
        <span className="block font-medium text-navy-900">{title}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
    </label>
  );
}

export default async function CourseSettingsPage({ params }: PageProps<"/[locale]/admin/courses/[subjectId]/settings">) {
  const { locale, subjectId } = await params;
  if (!isLocale(locale)) notFound();
  const subject = await getSubjectTree(subjectId);
  if (!subject) notFound();
  const supabase = await createClient();
  const [options, { data: enrolledRows, count: enrolledCount }] = await Promise.all([
    getPricingOptions(subjectId, { activeOnly: false }),
    supabase.from("enrollments").select("user_id, source, expires_at, profiles(full_name, email)", { count: "exact" }).eq("subject_id", subjectId).order("created_at", { ascending: false }).limit(300),
  ]);
  const enrolled: EnrolledStudent[] = ((enrolledRows ?? []) as unknown as { user_id: string; source: string; expires_at: string | null; profiles: { full_name: string; email: string } | null }[]).map((e) => ({
    user_id: e.user_id,
    source: e.source,
    expires_at: e.expires_at,
    full_name: e.profiles?.full_name ?? "",
    email: e.profiles?.email ?? "",
  }));
  const dict = getDictionary(locale);
  const t = dict.courseSettings;
  const tc = dict.certificates;
  const [cert, issued, policy] = await Promise.all([getCertificateSettings(subjectId), listCertificates(subjectId), getCoursePolicy(subjectId)]);
  const tp = emailStrings(locale);
  // The date input shows the end day in Morocco time.
  const endsDay = policy?.accessEndsAt ? new Date(policy.accessEndsAt).toLocaleDateString("en-CA", { timeZone: "Africa/Casablanca" }) : "";
  const endsPast = Boolean(policy?.accessEndsAt && new Date(policy.accessEndsAt) < new Date());
  const issuedDate = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "medium" });
  const access = accessOf(subject);
  const player = parsePlayer(subject.player);
  const navigation = subject.navigation ?? "free";
  const courseUrl = `${await siteOrigin()}/${locale}/courses/${subject.id}`;

  const nav = [
    ["general", t.sections.general],
    ["access", t.sections.access],
    ["player", t.sections.player],
    ["navigation", t.sections.navigation],
    ["duration", tp.durationSection],
    ["pricing", dict.pricing.section],
    ["students", dict.enrolled.section],
    ["certificate", tc.section],
    ["danger", t.sections.danger],
  ] as const;

  return (
    <>
      <Link href={`/${locale}/admin/courses/${subject.id}`} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">
          ←
        </span>{" "}
        {t.back}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-1 text-muted">
        <span className="font-medium text-navy-900" dir="auto">
          {subject.title}
        </span>{" "}
        · {t.lead}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[12rem_1fr]">
        <nav aria-label={t.title} className="hidden lg:block">
          <ul className="sticky top-6 space-y-1 text-sm">
            {nav.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="block rounded-lg px-3 py-2 font-medium text-navy-800 hover:bg-white">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-6">
          <ActionForm action={updateCourseSettings} savedLabel={t.saved} className="course-settings space-y-6">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={subject.id} />

            <section id="general" className={section}>
              <div className={sectionHead}>
                <h2 className="text-lg font-semibold text-navy-900">{t.sections.general}</h2>
                <p className="text-sm text-muted">{t.general.lead}</p>
              </div>
              <div className={sectionBody}>
                <CourseCardFields
                  subjectId={subject.id}
                  initial={{ title: subject.title, description: subject.description, color: subject.color, image: subject.card_image ?? null }}
                  labels={t.general}
                  colors={SUBJECT_COLORS.map((c) => ({ value: c, label: dict.adminCourses.colors[c] }))}
                  errors={{ tooBig: dict.coursePage.tooBig, failed: dict.coursePage.failed }}
                />
              </div>
            </section>

            <section id="access" className={section}>
              <div className={sectionHead}>
                <h2 className="text-lg font-semibold text-navy-900">{t.sections.access}</h2>
                <p className="text-sm text-muted">{t.access.lead}</p>
              </div>
              <div className={`${sectionBody} grid gap-2`}>
                {ACCESS_STATES.map((a) => (
                  <Choice key={a} name="access" value={a} checked={access === a} title={t.access.states[a].name} hint={t.access.states[a].hint} />
                ))}
                <div className="mt-4">
                  <p className="mb-1.5 text-sm font-medium text-navy-900">{t.access.url}</p>
                  <CopyLink url={courseUrl} labels={t.access} />
                  <p className="mt-1.5 text-xs text-muted">{t.access.urlHint}</p>
                </div>
              </div>
            </section>

            <section id="player" className={section}>
              <div className={sectionHead}>
                <h2 className="text-lg font-semibold text-navy-900">{t.sections.player}</h2>
                <p className="text-sm text-muted">{t.player.lead}</p>
              </div>
              <div className={`${sectionBody} grid gap-x-8 gap-y-4 md:grid-cols-2`}>
                <div>
                  <Check name="outline" checked={player.outline} title={t.player.outline} hint={t.player.outlineHint} />
                  <Check name="showTitle" checked={player.showTitle} title={t.player.showTitle} />
                  <Check name="showProgress" checked={player.showProgress} title={t.player.showProgress} />
                  <Check name="expandAll" checked={player.expandAll} title={t.player.expandAll} hint={t.player.expandAllHint} />
                  <Check name="numberUnits" checked={player.numberUnits} title={t.player.numberUnits} />
                  <Check name="wrapTitles" checked={player.wrapTitles} title={t.player.wrapTitles} hint={t.player.wrapTitlesHint} />
                  <Check name="autoNext" checked={player.autoNext} title={t.player.autoNext} />
                </div>
                <div className="space-y-5">
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold text-navy-900">{t.player.navBar}</legend>
                    <div className="grid gap-2">
                      {NAV_BAR_POSITIONS.map((v) => (
                        <Choice key={v} name="navBar" value={v} checked={player.navBar === v} title={t.player.navBarOptions[v]} />
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold text-navy-900">{t.player.back}</legend>
                    <div className="grid gap-2">
                      {BACK_TARGETS.map((v) => (
                        <Choice key={v} name="back" value={v} checked={player.back === v} title={t.player.backOptions[v]} />
                      ))}
                    </div>
                  </fieldset>
                </div>
              </div>
            </section>

            <section id="navigation" className={section}>
              <div className={sectionHead}>
                <h2 className="text-lg font-semibold text-navy-900">{t.sections.navigation}</h2>
                <p className="text-sm text-muted">{t.navigation.lead}</p>
              </div>
              <div className={`${sectionBody} grid gap-2`}>
                {NAVIGATION_MODES.map((m) => (
                  <Choice key={m} name="navigation" value={m} checked={navigation === m} title={t.navigation.modes[m].name} hint={t.navigation.modes[m].hint} />
                ))}
              </div>
            </section>

            <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-end gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-card backdrop-blur">
              <button className={`${primaryBtn} save-settings`}>{t.save}</button>
            </div>
          </ActionForm>

          <section id="duration" className={section}>
            <div className={sectionHead}>
              <h2 className="text-lg font-semibold text-navy-900">{tp.durationSection}</h2>
              <p className="text-sm text-muted">{tp.durationLead}</p>
            </div>
            <div className={sectionBody}>
              {!policy ? (
                <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{tp.setupNeeded}</p>
              ) : (
                <ActionForm action={updateCoursePolicy} savedLabel={tp.saved} className="course-policy grid gap-5">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={subject.id} />
                  <div>
                    <div>
                      <span className="mb-1 block text-sm font-semibold text-navy-900">{tp.endsLabel}</span>
                      <DayMonthYear name="access_ends_at" defaultValue={endsDay} labels={tp.dateParts} />
                    </div>
                    <p className="mt-1.5 text-sm text-muted">{tp.endsHint}</p>
                    {endsPast && <p className="mt-2 rounded-xl bg-crimson-50 px-3 py-2 text-sm text-crimson-700">{tp.endsPast}</p>}
                    <Check name="apply_current" checked title={tp.applyCurrent} />
                  </div>
                  <label className="block max-w-xs">
                    <span className="mb-1 block text-sm font-semibold text-navy-900">{tp.completionLabel}</span>
                    <select name="completion_percent" defaultValue={String(policy.completionPercent)} className={inputClass}>
                      {[100, 90, 80, 75, 70, 60, 50].map((p) => (
                        <option key={p} value={p}>
                          {p === 100 ? tp.completionAll : `${p}%`}
                        </option>
                      ))}
                    </select>
                    <span className="mt-1.5 block text-sm text-muted">{tp.completionHint}</span>
                  </label>
                  <div>
                    <button className={`${primaryBtn} save-policy`}>{tp.save}</button>
                  </div>
                </ActionForm>
              )}
            </div>
          </section>

          <section id="pricing" className={section}>
            <div className={sectionHead}>
              <h2 className="text-lg font-semibold text-navy-900">{dict.pricing.section}</h2>
              <p className="text-sm text-muted">{dict.pricing.lead}</p>
            </div>
            <div className={sectionBody}>
              <PricingEditor locale={locale} subjectId={subject.id} options={options} dict={dict} />
            </div>
          </section>

          <section id="students" className={section}>
            <div className={sectionHead}>
              <h2 className="text-lg font-semibold text-navy-900">
                {dict.enrolled.section} <span className="text-sm font-normal text-muted">({enrolledCount ?? enrolled.length})</span>
              </h2>
              <p className="text-sm text-muted">{dict.enrolled.lead}</p>
            </div>
            <div className={sectionBody}>
              <EnrolledStudents locale={locale} subjectId={subject.id} students={enrolled} dict={dict} />
            </div>
          </section>

          <section id="certificate" className={section}>
            <div className={sectionHead}>
              <h2 className="text-lg font-semibold text-navy-900">{tc.section}</h2>
              <p className="text-sm text-muted">{tc.lead}</p>
            </div>
            <div className={`${sectionBody} grid gap-5`}>
              {!cert ? (
                <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{tc.setupNeeded}</p>
              ) : (
                <ActionForm action={updateCertificateSettings} savedLabel={tc.saved} className="certificate-settings grid gap-4">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={subject.id} />
                  <Check name="certificate_enabled" checked={cert.enabled} title={tc.enable} hint={tc.enableHint} />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-navy-900">{tc.titleLabel}</span>
                      <input name="certificate_title" maxLength={120} defaultValue={cert.title} placeholder={tc.defaultTitle} dir="auto" className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-xs font-semibold text-navy-900">{tc.signerLabel}</span>
                      <input name="certificate_signer" maxLength={120} defaultValue={cert.signer} placeholder={tc.signerPlaceholder} dir="auto" className={inputClass} />
                    </label>
                  </div>
                  <div>
                    <button className={`${primaryBtn} save-certificate`}>{tc.save}</button>
                  </div>
                </ActionForm>
              )}
              {cert && (
                <div>
                  <h3 className="text-sm font-semibold text-navy-900">{tc.issued}</h3>
                  {issued.length === 0 ? (
                    <p className="mt-1 text-sm text-muted">{tc.none}</p>
                  ) : (
                    <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
                      {issued.map((c) => (
                        <li key={c.code} className="issued-certificate flex flex-wrap items-center gap-3 px-4 py-3">
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium text-navy-900" dir="auto">
                              {c.full_name}
                            </span>
                            <span className="block text-xs text-muted">
                              <bdi className="font-mono">{c.code}</bdi> · {issuedDate.format(new Date(c.issued_at))}
                            </span>
                          </span>
                          <Link href={`/${locale}/certificates/${c.code}`} className="text-sm font-medium text-navy-800 hover:underline">
                            {tc.open}
                          </Link>
                          <form action={revokeCertificate}>
                            <input type="hidden" name="locale" value={locale} />
                            <input type="hidden" name="code" value={c.code} />
                            <ConfirmButton message={tc.confirmRevoke} className="revoke-certificate text-sm font-medium text-crimson-700 hover:underline">
                              {tc.revoke}
                            </ConfirmButton>
                          </form>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>

          <section id="danger" className={`${section} border-crimson-600/30`}>
            <div className={sectionHead}>
              <h2 className="text-lg font-semibold text-crimson-700">{t.sections.danger}</h2>
              <p className="text-sm text-muted">{t.deleteHint}</p>
            </div>
            <form action={deleteSubject} className={sectionBody}>
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={subject.id} />
              <ConfirmButton message={dict.adminCourses.confirmDelete} className={dangerBtn}>
                {dict.adminCourses.delete}
              </ConfirmButton>
            </form>
          </section>
        </div>
      </div>
    </>
  );
}
