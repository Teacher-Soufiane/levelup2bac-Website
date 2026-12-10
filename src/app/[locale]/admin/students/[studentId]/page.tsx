import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireAdmin, type Profile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { dateTimeFormat, formatDuration, getProgressReport } from "@/lib/quiz";
import { ProgressSubjects } from "@/components/progress/progress-report";
import { Medal } from "@/components/course/unit-badges";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { DialogButton } from "@/components/admin/dialog-button";
import { Modal } from "@/components/admin/modal";
import { ManageMenu, TypeToConfirm, type ManageGroup } from "@/components/admin/manage-menu";
import { ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import {
  addStudentNote,
  addStudentTag,
  clearStudentDevices,
  anonymizeStudent,
  deleteStudent,
  deleteStudentNote,
  enrollStudent,
  removeStudentTag,
  sendStudentPasswordReset,
  setAccountActive,
  unenroll,
  updateStudent,
} from "../../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/students/[studentId]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).report.title } : {};
}

const TABS = ["overview", "courses", "payments", "activity"] as const;
type Tab = (typeof TABS)[number];

const AVATAR_COLORS = ["bg-navy-800", "bg-crimson-600", "bg-teal-700", "bg-gold-400 text-navy-900"];

function dateFormat(locale: Locale) {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "medium" });
}

/** True when an optional table is missing (its setup SQL file hasn't been run yet). */
function missing(error: { code?: string; message?: string } | null) {
  return Boolean(error && (error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message ?? "")));
}

/** One student's profile for admins: details, stats, tags, notes, badges, courses, payments and activity. */
export default async function StudentProfilePage({ params, searchParams }: PageProps<"/[locale]/admin/students/[studentId]">) {
  const { locale, studentId } = await params;
  if (!isLocale(locale) || !/^[0-9a-f-]{36}$/i.test(studentId)) notFound();
  const me = await requireAdmin(locale);
  const sp = await searchParams;
  const tab: Tab = TABS.includes(sp.tab as Tab) ? (sp.tab as Tab) : "overview";
  const added = sp.added === "partial" ? "partial" : sp.added === "1" ? "ok" : null;
  const dict = getDictionary(locale);
  const t = dict.studentProfile;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, email, full_name, role, locale, is_active, created_at").eq("id", studentId).maybeSingle();
  if (!data) notFound();
  const student = data as Profile;

  const [report, enrollRes, payRes, certRes, tagRes, noteRes, subjectRes, deviceRes] = await Promise.all([
    getProgressReport(student.id),
    supabase.from("enrollments").select("subject_id, source, expires_at, created_at, subjects(title)").eq("user_id", student.id).order("created_at", { ascending: false }),
    supabase
      .from("payments")
      .select("id, created_at, option_title, amount_cents, currency, method, status, subjects(title)")
      .eq("user_id", student.id)
      .order("created_at", { ascending: false }),
    supabase.from("certificates").select("code, course_title, issued_at").eq("user_id", student.id).order("issued_at", { ascending: false }),
    supabase.from("student_tags").select("tag").eq("student_id", student.id).order("created_at"),
    supabase.from("student_notes").select("id, body, created_at, profiles:author_id(full_name)").eq("student_id", student.id).order("created_at", { ascending: false }),
    supabase.from("subjects").select("id, title").order("position"),
    supabase.from("student_devices").select("id, label, created_at, last_seen_at").eq("user_id", student.id).order("created_at"),
  ]);
  const enrollments = (enrollRes.data ?? []) as unknown as { subject_id: string; source: string; expires_at: string | null; created_at: string; subjects: { title: string } | null }[];
  const payments = (payRes.data ?? []) as unknown as {
    id: string;
    created_at: string;
    option_title: string;
    amount_cents: number;
    currency: string;
    method: "bank" | "cashplus" | "cod";
    status: "pending" | "approved" | "rejected";
    subjects: { title: string } | null;
  }[];
  const certificates = (certRes.data ?? []) as { code: string; course_title: string; issued_at: string }[];
  const setupMissing = missing(tagRes.error) || missing(noteRes.error);
  const tags = (tagRes.data ?? []).map((r) => r.tag as string);
  const notes = (noteRes.data ?? []) as unknown as { id: string; body: string; created_at: string; profiles: { full_name: string } | null }[];
  const subjects = (subjectRes.data ?? []) as { id: string; title: string }[];
  const devices = (deviceRes.data ?? []) as { id: string; label: string; created_at: string; last_seen_at: string }[];

  // A badge for each unit whose published activities are all completed.
  const badges = report.subjects.flatMap((s) => {
    const units = new Map<string, boolean>();
    for (const l of s.lessons) units.set(l.unitTitle, (units.get(l.unitTitle) ?? true) && l.status === "completed");
    return [...units].map(([title, earned]) => ({ key: `${s.id}:${title}`, title, course: s.title, earned }));
  });
  const earnedBadges = badges.filter((b) => b.earned);

  const df = dateFormat(locale);
  const dtf = dateTimeFormat(locale);
  const { totals } = report;
  const coursesStarted = report.subjects.filter((s) => s.lessons.some((l) => l.status !== "not_started")).length;
  const initial = (student.full_name || student.email).trim().charAt(0).toUpperCase();
  const avatar = AVATAR_COLORS[student.email.length % AVATAR_COLORS.length];
  const base = `/${locale}/admin/students/${student.id}`;
  const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
  const closeLabel = dict.activities.close;

  const stats = [
    { label: t.courses, value: String(coursesStarted), icon: "M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Zm0 14a2 2 0 0 1 2-2h12" },
    { label: t.certificates, value: String(certificates.length), icon: "M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm-3 0-1 6 4-2 4 2-1-6" },
    { label: t.score, value: totals.quizAverage === null ? "–" : `${totals.quizAverage}%`, icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-3-6 6-6M9 9h.01M15 15h.01" },
    { label: t.studyTime, value: formatDuration(totals.watchedSeconds, locale), icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v4l3 2" },
    { label: t.lessons, value: `${totals.completed}/${totals.lessons}`, icon: "m5 12 4 4 10-10" },
    { label: t.lastSeen, value: totals.lastSeen ? df.format(new Date(totals.lastSeen)) : t.never, icon: "M3 12h4l3-8 4 16 3-8h4", small: true },
  ];

  // Activity: lessons opened or completed, quiz attempts and certificates, newest first.
  let activity: { at: string; kind: "opened" | "completed" | "quiz" | "certificate"; title: string; detail?: string }[] = [];
  if (tab === "activity") {
    const [{ data: prog }, { data: quiz }] = await Promise.all([
      supabase.from("lesson_progress").select("started_at, completed_at, lessons(title)").eq("user_id", student.id).order("last_seen_at", { ascending: false }).limit(60),
      supabase.from("quiz_attempts").select("submitted_at, score, max_score, lessons(title)").eq("user_id", student.id).order("submitted_at", { ascending: false }).limit(60),
    ]);
    for (const p of (prog ?? []) as unknown as { started_at: string; completed_at: string | null; lessons: { title: string } | null }[]) {
      const title = p.lessons?.title ?? "";
      activity.push({ at: p.started_at, kind: "opened", title });
      if (p.completed_at) activity.push({ at: p.completed_at, kind: "completed", title });
    }
    for (const q of (quiz ?? []) as unknown as { submitted_at: string; score: number; max_score: number; lessons: { title: string } | null }[])
      activity.push({ at: q.submitted_at, kind: "quiz", title: q.lessons?.title ?? "", detail: `${q.score}/${q.max_score}` });
    for (const c of certificates) activity.push({ at: c.issued_at, kind: "certificate", title: c.course_title });
    activity = activity.sort((a, b) => b.at.localeCompare(a.at)).slice(0, 80);
  }
  const activityStyle = {
    opened: "bg-navy-50 text-navy-800",
    completed: "bg-teal-50 text-teal-800",
    quiz: "bg-gold-100 text-navy-900",
    certificate: "bg-crimson-50 text-crimson-700",
  } as const;
  const activityLabel = { opened: t.opened, completed: t.completed, quiz: t.quiz, certificate: t.certificate };

  const tm = t.manage;
  // Admin accounts (and your own) are never suspended, anonymized or deleted from here.
  const removable = student.role !== "admin" && student.id !== me.id;
  const anonymized = student.email.endsWith("@deleted.invalid");
  const manageGroups: ManageGroup[] = [
    {
      title: tm.profile,
      items: [
        ...(anonymized ? [] : [{ kind: "dialog" as const, target: "dlg-reset", label: tm.resetPassword, className: "reset-password" }]),
        ...(anonymized ? [] : [{ kind: "link" as const, href: `mailto:${student.email}`, label: tm.sendEmail, className: "send-email" }]),
      ],
    },
    { title: tm.products, items: [{ kind: "dialog", target: "dlg-enroll", label: tm.enroll, className: "enroll-student" }] },
    removable
      ? {
          title: tm.remove,
          items: [
            { kind: "submit", form: "suspend-form", label: student.is_active ? tm.suspend : tm.unsuspend, className: "suspend-user" },
            ...(anonymized ? [] : [{ kind: "dialog" as const, target: "dlg-anonymize", label: tm.anonymize, className: "anonymize-user", danger: true }]),
            { kind: "dialog", target: "dlg-delete", label: tm.delete, className: "delete-user", danger: true },
          ],
        }
      : { title: tm.remove, items: [], note: tm.adminNote },
  ];

  return (
    <>
      <Link href={`/${locale}/admin/students`} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">
          ←
        </span>{" "}
        {t.back}
      </Link>

      {added && (
        <p role="status" className={`added-notice mt-4 rounded-2xl px-4 py-3 text-sm font-medium ${added === "partial" ? "bg-amber-50 text-amber-900" : "bg-teal-50 text-teal-800"}`}>
          {added === "partial" ? dict.addUser.partial : dict.addUser.added}
        </p>
      )}
      {/* Header: who, and what the admin can do */}
      <div className="student-header mt-4 flex flex-wrap items-center gap-4">
        <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full font-display text-3xl font-semibold text-white shadow-card ${avatar}`} aria-hidden>
          {initial}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="bidi-plain font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{student.full_name || dict.admin.noName}</h1>
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${student.role === "admin" ? "bg-crimson-50 text-crimson-700" : "bg-navy-50 text-navy-800"}`}>
              {student.role === "admin" ? t.admin : t.student}
            </span>
            {!student.is_active && <span className="rounded-full bg-crimson-50 px-2.5 py-0.5 text-xs font-medium text-crimson-700">{dict.admin.inactive}</span>}
          </div>
          <p className="mt-0.5 text-sm text-muted">
            <span dir="ltr">{student.email}</span> · {t.registered} {df.format(new Date(student.created_at))}
          </p>
        </div>
      </div>

      <div className="student-actions mt-5 flex flex-wrap items-center gap-2">
        <DialogButton label={t.edit} title={t.editTitle} closeLabel={closeLabel} className={`${primaryBtn} edit-student`}>
          <ActionForm action={updateStudent} savedLabel={t.saved} className="space-y-4">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={student.id} />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.fullName}</span>
              <input name="full_name" required maxLength={120} defaultValue={student.full_name} className={inputClass} />
            </label>
            <button className={primaryBtn}>{t.save}</button>
          </ActionForm>
        </DialogButton>
        <ManageMenu label={tm.button} groups={manageGroups} />
      </div>

      {/* What the "Manage user" menu opens */}
      <Modal id="dlg-reset" title={tm.resetPassword} closeLabel={closeLabel}>
        <ActionForm action={sendStudentPasswordReset} savedLabel={tm.resetSent} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="id" value={student.id} />
          <p className="text-sm text-muted">
            <span dir="ltr">{student.email}</span>
          </p>
          <button className={`${primaryBtn} send-reset`}>{tm.resetPassword}</button>
        </ActionForm>
      </Modal>
      <Modal id="dlg-enroll" title={t.enroll} closeLabel={closeLabel}>
        <ActionForm action={enrollStudent} savedLabel={t.saved} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="user_id" value={student.id} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.course}</span>
            <select name="subject_id" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                …
              </option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
          <button className={primaryBtn}>{t.enrollBtn}</button>
        </ActionForm>
      </Modal>
      {removable && (
        <>
          <form id="suspend-form" action={setAccountActive} className="hidden">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={student.id} />
            <input type="hidden" name="value" value={String(!student.is_active)} />
          </form>
          <Modal id="dlg-anonymize" title={tm.anonymizeTitle} closeLabel={closeLabel}>
            <ActionForm action={anonymizeStudent} savedLabel={tm.done} className="anonymize-form">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={student.id} />
              <p className="mb-4 text-sm text-muted">{tm.anonymizeLead}</p>
              <TypeToConfirm expected={student.email} label={tm.typeEmail} button={tm.anonymize} />
            </ActionForm>
          </Modal>
          <Modal id="dlg-delete" title={tm.deleteTitle} closeLabel={closeLabel}>
            <ActionForm action={deleteStudent} className="delete-form">
              <input type="hidden" name="locale" value={locale} />
              <input type="hidden" name="id" value={student.id} />
              <p className="mb-4 text-sm text-muted">{tm.deleteLead}</p>
              <TypeToConfirm expected={student.email} label={tm.typeEmail} button={tm.delete} />
            </ActionForm>
          </Modal>
        </>
      )}

      {/* Tabs */}
      <nav className="student-tabs mt-6 flex gap-1 overflow-x-auto border-b border-line" aria-label={t.tabs.overview}>
        {TABS.map((k) => (
          <Link
            key={k}
            href={k === "overview" ? base : `${base}?tab=${k}`}
            aria-current={tab === k ? "page" : undefined}
            className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
              tab === k ? "border-crimson-600 text-navy-900" : "border-transparent text-muted hover:text-navy-800"
            }`}
          >
            {t.tabs[k]}
          </Link>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
          <div className="space-y-6">
            <section className={`student-stats ${card} grid grid-cols-2 gap-px overflow-hidden bg-line sm:grid-cols-3`}>
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center bg-white px-3 py-5 text-center">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-crimson-600" aria-hidden>
                    <path d={s.icon} />
                  </svg>
                  <p className={`mt-2 font-display font-semibold text-navy-900 ${s.small ? "text-base" : "text-2xl"}`}>{s.value}</p>
                  <p className="text-xs font-medium text-muted">{s.label}</p>
                </div>
              ))}
            </section>

            <section className={`student-badges ${card} p-5`}>
              <h2 className="font-semibold text-navy-900">
                {t.badges} <span className="text-sm font-medium text-muted">({earnedBadges.length})</span>
              </h2>
              {earnedBadges.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{t.noBadges}</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {earnedBadges.map((b, i) => (
                    <li key={b.key} className="flex w-20 flex-col items-center text-center" title={`${b.course} · ${b.title}`}>
                      <Medal n={i + 1} earned className="h-10 w-9" />
                      <span className="mt-1 line-clamp-2 text-[11px] font-medium leading-tight text-navy-900" dir="auto">
                        {b.title}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {student.role !== "admin" && (
              <section className={`student-devices ${card} p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-semibold text-navy-900">
                    {t.devices} <span className="text-sm font-medium text-muted">({devices.length}/2)</span>
                  </h2>
                  {devices.length > 0 && (
                    <form action={clearStudentDevices}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="studentId" value={student.id} />
                      <ConfirmButton message={t.clearDevicesConfirm} className="clear-devices rounded-full border border-line px-3 py-1 text-sm font-semibold text-crimson-700 hover:border-crimson-600 hover:bg-crimson-50">
                        {t.clearDevices}
                      </ConfirmButton>
                    </form>
                  )}
                </div>
                {devices.length === 0 ? (
                  <p className="mt-2 text-sm text-muted">{t.noDevices}</p>
                ) : (
                  <ul className="mt-3 space-y-2">
                    {devices.map((d) => (
                      <li key={d.id} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                        <span className="font-medium text-navy-900" dir="ltr">
                          {d.label || "—"}
                        </span>
                        <span className="text-xs text-muted">{df.format(new Date(d.last_seen_at))}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </div>

          <div className="space-y-6">
            {setupMissing && <p className="rounded-xl border border-gold-400/60 bg-gold-100 px-4 py-3 text-sm text-navy-900">{t.setupNeeded}</p>}
            <section className={`student-tags ${card} p-5`}>
              <h2 className="font-semibold text-navy-900">{t.tags}</h2>
              {tags.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{t.noTags}</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <li key={tag} className="student-tag inline-flex items-center gap-1 rounded-full bg-navy-50 py-1 pe-1 ps-3 text-sm font-medium text-navy-800">
                      <bdi>{tag}</bdi>
                      <form action={removeStudentTag}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="student_id" value={student.id} />
                        <input type="hidden" name="tag" value={tag} />
                        <button aria-label={`${t.removeTag}: ${tag}`} className="flex h-5 w-5 items-center justify-center rounded-full text-xs text-muted hover:bg-white hover:text-crimson-700">
                          ✕
                        </button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
              {!setupMissing && (
                <ActionForm action={addStudentTag} resetOnSave className="add-tag mt-3 flex gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="student_id" value={student.id} />
                  <input name="tag" required maxLength={40} placeholder={t.tagPlaceholder} aria-label={t.tagPlaceholder} className={`${inputClass} py-2 text-sm`} />
                  <button className={`${ghostBtn} shrink-0`}>+ {t.addTag}</button>
                </ActionForm>
              )}
            </section>

            <section className={`student-notes ${card} p-5`}>
              <h2 className="font-semibold text-navy-900">{t.notes}</h2>
              <p className="text-xs text-muted">{t.notesLead}</p>
              {!setupMissing && (
                <ActionForm action={addStudentNote} resetOnSave className="add-note mt-3 space-y-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="student_id" value={student.id} />
                  <textarea name="body" required maxLength={2000} rows={3} placeholder={t.notePlaceholder} aria-label={t.notePlaceholder} className={`${inputClass} text-sm`} />
                  <button className={primaryBtn}>{t.addNote}</button>
                </ActionForm>
              )}
              {notes.length === 0 ? (
                <p className="mt-3 text-sm text-muted">{t.noNotes}</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {notes.map((n) => (
                    <li key={n.id} className="student-note rounded-xl bg-paper px-4 py-3">
                      <p className="whitespace-pre-line text-sm text-ink" dir="auto">
                        {n.body}
                      </p>
                      <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                        <span>
                          {n.profiles?.full_name ? `${n.profiles.full_name} · ` : ""}
                          {dtf.format(new Date(n.created_at))}
                        </span>
                        <form action={deleteStudentNote} className="ms-auto">
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={n.id} />
                          <ConfirmButton message={t.confirmDeleteNote} className="text-crimson-700 hover:underline">
                            {t.deleteNote}
                          </ConfirmButton>
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}

      {tab === "courses" && (
        <div className="mt-6 space-y-8">
          <section className={`student-enrollments ${card} overflow-hidden`}>
            <h2 className="border-b border-line px-5 py-3 font-semibold text-navy-900">{t.enrolled}</h2>
            {enrollments.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">{t.noEnrollments}</p>
            ) : (
              <ul className="divide-y divide-line">
                {enrollments.map((e) => (
                  <li key={e.subject_id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm">
                    <Link href={`/${locale}/admin/courses/${e.subject_id}`} className="bidi-plain min-w-0 flex-1 font-medium text-navy-900 hover:underline">
                      {e.subjects?.title}
                    </Link>
                    <span className="rounded-full bg-paper-deep px-2.5 py-0.5 text-xs text-muted">{e.source === "payment" ? t.fromPayment : t.fromAdmin}</span>
                    <span className="text-muted">
                      {t.since} {df.format(new Date(e.created_at))} · {e.expires_at ? `${t.expires} ${df.format(new Date(e.expires_at))}` : t.noEnd}
                    </span>
                    <form action={unenroll}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="user_id" value={student.id} />
                      <input type="hidden" name="subject_id" value={e.subject_id} />
                      <ConfirmButton message={t.confirmUnenroll} className="text-sm font-medium text-crimson-700 hover:underline">
                        {t.unenroll}
                      </ConfirmButton>
                    </form>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="mb-4 text-xl font-semibold text-navy-900">{t.progress}</h2>
            {totals.started === 0 && <p className="mb-6 rounded-xl border border-dashed border-line bg-white px-5 py-6 text-center text-muted">{dict.report.noActivity}</p>}
            <ProgressSubjects report={report} locale={locale} dict={dict} linkLessons={false} />
          </section>
        </div>
      )}

      {tab === "payments" && (
        <section className={`student-payments mt-6 ${card} overflow-hidden`}>
          {payments.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted">{t.noPayments}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-5 py-3 text-start font-semibold">{t.date}</th>
                    <th className="px-5 py-3 text-start font-semibold">{t.course}</th>
                    <th className="px-5 py-3 text-start font-semibold">{t.amount}</th>
                    <th className="px-5 py-3 text-start font-semibold">{t.method}</th>
                    <th className="px-5 py-3 text-start font-semibold">{t.status}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="whitespace-nowrap px-5 py-3 text-muted">{df.format(new Date(p.created_at))}</td>
                      <td className="px-5 py-3 font-medium text-navy-900">
                        <bdi>{p.subjects?.title}</bdi>
                        {p.option_title && <span className="block text-xs font-normal text-muted">{p.option_title}</span>}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3" dir="ltr">
                        {(p.amount_cents / 100).toLocaleString("fr-MA")} {p.currency}
                      </td>
                      <td className="px-5 py-3 text-muted">{t.methods[p.method] ?? p.method}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            p.status === "approved" ? "bg-teal-50 text-teal-800" : p.status === "rejected" ? "bg-crimson-50 text-crimson-700" : "bg-gold-100 text-navy-900"
                          }`}
                        >
                          {t.statuses[p.status] ?? p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "activity" && (
        <section className={`student-activity mt-6 ${card} p-5`}>
          {activity.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">{t.noActivity}</p>
          ) : (
            <ol className="space-y-2">
              {activity.map((a, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <span className="w-36 shrink-0 text-xs text-muted">{dtf.format(new Date(a.at))}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${activityStyle[a.kind]}`}>{activityLabel[a.kind]}</span>
                  <bdi className="min-w-0 flex-1 font-medium text-navy-900">{a.title}</bdi>
                  {a.detail && <span className="font-semibold text-navy-900" dir="ltr">{a.detail}</span>}
                </li>
              ))}
            </ol>
          )}
        </section>
      )}
    </>
  );
}
