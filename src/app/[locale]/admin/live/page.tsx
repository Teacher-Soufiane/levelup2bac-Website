import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, type Locale } from "@/i18n/config";
import { listSubjects } from "@/lib/courses";
import { getAdminLives, splitLives, type AdminLive } from "@/lib/live/data";
import { liveStrings } from "@/lib/live/strings";
import { liveTime, liveWhen, PROVIDER_NAMES, providerOf, utcToMorocco, whatsappShareUrl } from "@/lib/live/links";
import { publicSiteUrl } from "@/lib/site-url";
import { dailyConfigured, FREE_MINUTES, FREE_STOP, minutesThisMonth } from "@/lib/live/daily";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { DayMonthYear } from "@/components/admin/date-fields";
import { dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { copyLiveNextWeek, deleteLive, saveLive, saveLiveReminderHours } from "./actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/live">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: liveStrings(locale).adminTitle } : {};
}

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const DURATIONS = [30, 45, 60, 75, 90, 120, 150, 180];
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));

/** The next Sunday at 20:00 (Morocco), as a starting suggestion. */
function suggestedDate() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + ((7 - d.getUTCDay()) % 7 || 7));
  return d.toISOString().slice(0, 10);
}

function LiveFields({ locale, subjects, live, classroomReady }: { locale: Locale; subjects: { id: string; title: string }[]; live?: AdminLive; classroomReady: boolean }) {
  const t = liveStrings(locale);
  const local = live ? utcToMorocco(live.starts_at) : { date: suggestedDate(), time: "20:00" };
  const [h, m] = local.time.split(":");
  const label = "mb-1 block text-sm font-medium text-navy-900";
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      {live && <input type="hidden" name="id" value={live.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className={label}>{t.sessionTitle}</span>
          <input name="title" required maxLength={200} defaultValue={live?.title ?? ""} placeholder="Live: Unit 3 – Grammar" dir="auto" className={inputClass} />
        </label>
        <label className="block">
          <span className={label}>{t.course}</span>
          <select name="subject_id" defaultValue={live?.subject_id ?? subjects[0]?.id} className={inputClass}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={label}>{t.duration}</span>
          <select name="duration" defaultValue={String(live?.duration_minutes ?? 60)} className={inputClass}>
            {(live && !DURATIONS.includes(live.duration_minutes) ? [live.duration_minutes, ...DURATIONS] : DURATIONS).map((d) => (
              <option key={d} value={d}>
                {d} {t.minutes}
              </option>
            ))}
          </select>
        </label>
        <div>
          <span className={label}>{t.date}</span>
          <DayMonthYear name="date" defaultValue={local.date} labels={t.dayLabels} />
        </div>
        <div>
          <span className={label}>{t.time}</span>
          <div dir="ltr" className="flex items-center gap-2">
            <select name="hour" defaultValue={h} aria-label="hour" className={`${inputClass} w-auto`}>
              {HOURS.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <span className="font-bold">:</span>
            <select name="minute" defaultValue={MINUTES.includes(m) ? m : "00"} aria-label="minute" className={`${inputClass} w-auto`}>
              {MINUTES.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
        </div>
        {classroomReady ? (
          <fieldset className="sm:col-span-2">
            <legend className={label}>{t.where}</legend>
            <div className="grid gap-2">
              <label className="flex cursor-pointer items-start gap-2">
                <input type="radio" name="where" value="classroom" defaultChecked={live ? live.classroom : true} className="mt-1 h-4 w-4 accent-navy-800" />
                <span>{t.whereClassroom}</span>
              </label>
              <label className="flex cursor-pointer items-start gap-2">
                <input type="radio" name="where" value="link" defaultChecked={live ? !live.classroom : false} className="mt-1 h-4 w-4 accent-navy-800" />
                <span>{t.whereLink}</span>
              </label>
            </div>
          </fieldset>
        ) : (
          <p className="text-sm text-crimson-700 sm:col-span-2">🏫 {t.classroomNeedsSetup}</p>
        )}
        <label className="block sm:col-span-2">
          <span className={label}>{t.link}</span>
          <input name="join_url" maxLength={1000} defaultValue={live?.join_url ?? ""} placeholder="https://youtube.com/live/…  ·  https://meet.google.com/…" dir="ltr" className={inputClass} />
          <span className="mt-1 block text-xs text-muted">{t.linkHint}</span>
          <span className="mt-1 block text-xs text-crimson-700">{t.facebookWarn}</span>
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>{t.description}</span>
          <textarea name="description" maxLength={2000} rows={2} defaultValue={live?.description ?? ""} dir="auto" className={inputClass} />
        </label>
        {live && (
          <label className="block sm:col-span-2">
            <span className={label}>{t.recording}</span>
            <input name="recording_url" maxLength={1000} defaultValue={live.recording_url} placeholder="https://…" dir="ltr" className={inputClass} />
            <span className="mt-1 block text-xs text-muted">{t.recordingHint}</span>
          </label>
        )}
        <fieldset className="sm:col-span-2">
          <legend className={label}>{t.audience}</legend>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <label className="flex cursor-pointer items-center gap-2">
              <input type="radio" name="audience" value="enrolled" defaultChecked={(live?.audience ?? "enrolled") === "enrolled"} className="h-4 w-4 accent-navy-800" />
              {t.audienceEnrolled}
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input type="radio" name="audience" value="everyone" defaultChecked={live?.audience === "everyone"} className="h-4 w-4 accent-navy-800" />
              {t.audienceEveryone}
            </label>
          </div>
        </fieldset>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" name="send_reminder" defaultChecked={live?.send_reminder ?? true} className="h-5 w-5 accent-navy-800" />
          {t.reminder}
        </label>
        <label className="flex cursor-pointer items-center gap-3">
          <input type="checkbox" name="is_published" defaultChecked={live?.is_published ?? true} className="h-5 w-5 accent-navy-800" />
          {t.published}
        </label>
      </div>
      <div>
        <button className={primaryBtn}>{t.save}</button>
      </div>
    </>
  );
}

export default async function AdminLivePage({ params }: PageProps<"/[locale]/admin/live">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = liveStrings(locale);
  const [data, subjects, used] = await Promise.all([getAdminLives(), listSubjects(), minutesThisMonth()]);
  const classroomReady = data?.classroomReady ?? false;
  const { coming: upcoming, past } = splitLives(data?.lives ?? [], true);

  const row = (l: AdminLive, isPast: boolean) => {
    const provider = l.join_url ? providerOf(l.join_url) : null;
    const hasRec = Boolean(l.recording_url) || provider === "youtube";
    return (
      <li key={l.id} className={`${card} admin-live overflow-hidden`}>
        <details>
          <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-1 p-4">
            <span className="font-semibold text-navy-900" dir="auto">{l.title}</span>
            <span className="text-sm text-muted">
              {liveWhen(l.starts_at, locale)} · <span dir="ltr">{liveTime(l.starts_at)}</span> · {l.duration_minutes} {t.minutes}
            </span>
            <span className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
              <span className="rounded-full bg-navy-50 px-2 py-0.5 text-navy-900">{l.classroom ? `🏫 ${t.classroomName}` : provider ? PROVIDER_NAMES[provider] : t.noLink}</span>
              {l.audience === "everyone" && <span className="rounded-full bg-teal-50 px-2 py-0.5 text-teal-800">{t.audienceEveryone}</span>}
              {!l.is_published && <span className="rounded-full bg-line px-2 py-0.5 text-muted">{t.draft}</span>}
              {isPast && (hasRec ? <span className="rounded-full bg-teal-600 px-2 py-0.5 text-white">✓ {t.hasRecording}</span> : <span className="rounded-full bg-gold-100 px-2 py-0.5 text-navy-900">{t.needsRecording}</span>)}
            </span>
            <span className="ms-auto text-sm font-semibold text-navy-800">{t.edit} ✎</span>
          </summary>
          <div className="border-t border-line p-4 sm:p-5">
            <ActionForm action={saveLive} savedLabel={t.saved} className="grid gap-4">
              <LiveFields locale={locale} subjects={subjects} live={l} classroomReady={classroomReady} />
            </ActionForm>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              <form action={copyLiveNextWeek}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={l.id} />
                <button className={ghostBtn}>⟳ {t.copyNextWeek}</button>
              </form>
              <form action={deleteLive}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={l.id} />
                <ConfirmButton message={t.deleteConfirm} className={dangerBtn}>
                  {t.delete}
                </ConfirmButton>
              </form>
            </div>
          </div>
        </details>
        {!isPast && l.classroom && (
          <div className="border-t border-line px-4 py-2.5">
            <Link
              href={`/${locale}/live/${l.id}`}
              className="admin-live-classroom inline-flex items-center gap-2 rounded-full bg-crimson-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-crimson-700"
            >
              🏫 {t.enterClassroomTeacher}
            </Link>
          </div>
        )}
        {!isPast && l.is_published && (
          <div className="border-t border-line px-4 py-2.5">
            <a
              href={whatsappShareUrl(l, publicSiteUrl())}
              target="_blank"
              rel="noopener noreferrer"
              className="live-whatsapp inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z" />
              </svg>
              {t.shareWhatsapp}
            </a>
            <span className="ms-3 text-xs text-muted">{t.shareWhatsappHint}</span>
          </div>
        )}
      </li>
    );
  };

  return (
    <div className="admin-live-page space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-navy-900">{t.adminTitle}</h1>
        <p className="mt-1 text-muted">{t.adminLead}</p>
        <Link href={`/${locale}/live`} className="mt-2 inline-block text-sm font-semibold text-crimson-600 hover:underline">
          {t.title} ↗
        </Link>
      </div>

      {data === null ? (
        <p role="alert" className="rounded-[var(--radius-card)] border border-gold-400 bg-gold-100 px-5 py-4 text-navy-900">⚠ {t.setupNeeded}</p>
      ) : (
        <>
          <section className={`${card} p-5 sm:p-6`} id="new-live">
            <h2 className="mb-4 text-lg font-semibold text-navy-900">＋ {t.add}</h2>
            <ActionForm action={saveLive} savedLabel={t.saved} className="grid gap-4" resetOnSave>
              <LiveFields locale={locale} subjects={subjects} classroomReady={classroomReady} />
            </ActionForm>
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.upcomingAdmin}</h2>
            {upcoming.length === 0 ? <p className="text-sm text-muted">{t.none}</p> : <ul className="space-y-3">{upcoming.map((l) => row(l, false))}</ul>}
          </section>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.pastAdmin}</h2>
            {past.length === 0 ? <p className="text-sm text-muted">{t.none}</p> : <ul className="space-y-3">{past.map((l) => row(l, true))}</ul>}
          </section>

          <section className={`${card} admin-live-minutes p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-navy-900">🏫 {t.freeMinutes}</h2>
            {!dailyConfigured() ? (
              <p className="mt-2 text-sm text-crimson-700">{t.freeMinutesOff}</p>
            ) : used === null ? (
              <p className="mt-2 text-sm text-muted">—</p>
            ) : (
              <div className="mt-3">
                <p className="text-sm font-semibold text-navy-900" dir="ltr">
                  {used.toLocaleString("en-US")} / {FREE_MINUTES.toLocaleString("en-US")}
                </p>
                <div className="mt-2 h-3 overflow-hidden rounded-full bg-paper">
                  <div
                    className={`h-full rounded-full ${used >= FREE_STOP ? "bg-crimson-600" : used >= FREE_MINUTES * 0.7 ? "bg-gold-400" : "bg-teal-600"}`}
                    style={{ width: `${Math.min(100, (used / FREE_MINUTES) * 100)}%` }}
                  />
                </div>
              </div>
            )}
            <p className="mt-2 text-xs text-muted">{t.freeMinutesHint}</p>
          </section>

          <section className={`${card} p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-navy-900">✉ {t.reminderSettings}</h2>
            {!data.reminderOn && <p className="mt-2 text-sm text-crimson-700">{t.reminderOff}</p>}
            <ActionForm action={saveLiveReminderHours} savedLabel={t.saved} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="locale" value={locale} />
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-navy-900">{t.reminderHours}</span>
                <input name="hours" type="number" min={1} max={24} defaultValue={data.reminderHours} dir="ltr" className={`${inputClass} w-28`} />
              </label>
              <button className={primaryBtn}>{t.save}</button>
            </ActionForm>
            <p className="mt-3 text-xs text-muted">
              <Link href={`/${locale}/admin/emails#live_reminder`} className="font-semibold text-navy-800 hover:underline">
                {t.reminderText}
              </Link>
            </p>
            <p className="mt-1 text-xs text-muted">{t.dailyLimitWarn}</p>
          </section>
        </>
      )}
    </div>
  );
}
