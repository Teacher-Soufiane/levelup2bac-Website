import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { requireProfile } from "@/lib/auth";
import { getLiveSessions, liveState, OPEN_BEFORE_MS, splitLives, type LiveSession } from "@/lib/live/data";
import { liveStrings } from "@/lib/live/strings";
import { embedUrl, liveTime, liveWhen, PROVIDER_NAMES, providerOf, youtubeChatUrl } from "@/lib/live/links";
import { Countdown } from "@/components/live/countdown";
import { LivePlayer } from "@/components/live/live-player";

export async function generateMetadata({ params }: PageProps<"/[locale]/live">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: liveStrings(locale).title } : {};
}

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";

/** «الحصص المباشرة»: the weekly live with the teacher, its countdown, and past recordings. */
export default async function LivePage({ params }: PageProps<"/[locale]/live">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const t = liveStrings(locale);
  const [sessions, head] = await Promise.all([getLiveSessions(), headers()]);
  const host = (head.get("host") ?? "www.levelup2bac.com").split(":")[0];
  const { now, coming, past } = splitLives(sessions ?? []);
  const main = coming[0] ?? null;
  const later = coming.slice(1);

  return (
    <div className="live-page">
      <section className="bg-[linear-gradient(135deg,#112c73,#0a1a47)] text-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
          <p className="flex items-center gap-2 text-xs font-black tracking-[0.25em] text-gold-300" dir="ltr">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson-500 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-crimson-500" />
            </span>
            LIVE · LEVEL UP 2BAC
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">{t.title}</h1>
          <p className="mt-1 max-w-2xl text-white/75">{t.lead}</p>

          {sessions === null ? (
            <p role="alert" className="mt-6 rounded-2xl bg-white/10 px-5 py-4 text-white/85">⚠ {t.setupNeeded}</p>
          ) : main ? (
            <MainLive s={main} locale={locale} host={host} now={now} teacher={profile.role === "admin"} />
          ) : (
            <p className="mt-6 rounded-2xl border border-white/15 bg-white/5 px-5 py-6 text-center text-white/80">{t.empty}</p>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
        {later.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.upcoming}</h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {later.map((s) => (
                <li key={s.id} className={`${card} live-upcoming flex items-center gap-4 p-4`}>
                  <DateBadge iso={s.starts_at} locale={locale} />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy-900" dir="auto">{s.title}</p>
                    <p className="text-sm text-muted">
                      <span dir="ltr">{liveTime(s.starts_at)}</span> · {s.duration_minutes} {t.minutes}
                      {s.audience === "everyone" && <span className="ms-2 rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">{t.openToAll}</span>}
                    </p>
                  </div>
                  {!s.can_join && <span aria-hidden>🔒</span>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {past.length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.recordings}</h2>
            <ul className="space-y-3">
              {past.map((s) => {
                const embed = s.recording_url ? embedUrl(s.recording_url) : null;
                return (
                  <li key={s.id} className={`${card} live-recording overflow-hidden`}>
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center gap-4 p-4">
                        <DateBadge iso={s.starts_at} locale={locale} muted />
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-navy-900" dir="auto">{s.title}</p>
                          <p className="text-sm text-muted">
                            {s.has_recording ? (s.can_join ? `▶ ${t.watchRecording}` : `🔒 ${t.watchRecording}`) : t.recordingSoon}
                          </p>
                        </div>
                        <span aria-hidden className="text-muted transition group-open:rotate-180">⌄</span>
                      </summary>
                      <div className="border-t border-line p-4">
                        {s.description && <p className="mb-3 whitespace-pre-line text-sm text-ink" dir="auto">{s.description}</p>}
                        {!s.can_join ? (
                          <Locked s={s} locale={locale} light />
                        ) : !s.recording_url ? (
                          <p className="text-sm text-muted">{t.recordingSoon}</p>
                        ) : embed ? (
                          <div className="relative aspect-video overflow-hidden rounded-2xl bg-black">
                            <iframe src={embed} title={s.title} loading="lazy" className="absolute inset-0 h-full w-full" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
                          </div>
                        ) : (
                          <a href={s.recording_url} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900">
                            ▶ {t.watchRecording} ↗
                          </a>
                        )}
                      </div>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function DateBadge({ iso, locale, muted = false }: { iso: string; locale: string; muted?: boolean }) {
  return (
    <div className={`flex w-14 shrink-0 flex-col items-center rounded-2xl py-1.5 ${muted ? "bg-paper text-navy-900" : "bg-crimson-600 text-white"}`}>
      <span className="text-[11px] font-semibold">{liveWhen(iso, locale, { weekday: "short" })}</span>
      <span className="font-display text-xl font-bold leading-tight">{liveWhen(iso, "en", { day: "numeric" })}</span>
      <span className="text-[11px]">{liveWhen(iso, locale, { month: "short" })}</span>
    </div>
  );
}

function Locked({ s, locale, light = false }: { s: LiveSession; locale: "ar" | "fr" | "en"; light?: boolean }) {
  const t = liveStrings(locale);
  return (
    <div className={`live-locked rounded-2xl px-5 py-4 text-center ${light ? "bg-paper text-navy-900" : "bg-white/10 text-white"}`}>
      <p className="font-semibold">
        🔒 {t.locked}
        <span dir="auto">{s.subject_title}</span>
      </p>
      <Link href={`/${locale}/courses/${s.subject_id}`} className="mt-3 inline-block rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-crimson-700">
        {t.lockedCta}
      </Link>
    </div>
  );
}

function MainLive({ s, locale, host, now, teacher }: { s: LiveSession; locale: "ar" | "fr" | "en"; host: string; now: number; teacher: boolean }) {
  const t = liveStrings(locale);
  const state = liveState(s, now);
  const open = state === "live" || state === "soon";
  const classroom = Boolean(s.classroom);
  const provider = !classroom && s.join_url ? providerOf(s.join_url) : null;
  const embed = !classroom && s.can_join && open && s.join_url ? embedUrl(s.join_url) : null;
  const chat = embed && provider === "youtube" && state === "live" ? youtubeChatUrl(s.join_url, host) : null;
  const opensAt = new Date(new Date(s.starts_at).getTime() - OPEN_BEFORE_MS).toISOString();
  const endsAt = new Date(new Date(s.starts_at).getTime() + s.duration_minutes * 60_000).toISOString();

  return (
    <div className="live-main mt-6 rounded-3xl bg-white/5 p-4 ring-1 ring-white/15 sm:p-6">
      <div className="flex flex-wrap items-center gap-2">
        {state === "live" ? (
          <span className="rounded-full bg-crimson-600 px-3 py-1 text-xs font-bold">● {t.liveNow}</span>
        ) : (
          <span className="rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-navy-900">{state === "soon" ? t.soon : t.next}</span>
        )}
        {s.audience === "everyone" && <span className="rounded-full bg-teal-600 px-3 py-1 text-xs font-bold">{t.openToAll}</span>}
        {provider && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">{t.joinVia} {PROVIDER_NAMES[provider]}</span>}
        {classroom && <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">🏫 {t.classroomName}</span>}
      </div>
      <h2 className="mt-3 font-display text-2xl font-semibold sm:text-3xl" dir="auto">{s.title}</h2>
      <p className="mt-1 text-white/80">
        {liveWhen(s.starts_at, locale)} · <span dir="ltr">{liveTime(s.starts_at)}</span> ({t.moroccoTime}) · {s.duration_minutes} {t.minutes}
      </p>
      {s.description && <p className="mt-2 whitespace-pre-line text-white/75" dir="auto">{s.description}</p>}

      {state !== "live" && (
        <div className="mt-5">
          <p className="mb-2 text-center text-sm text-white/70">{t.startsIn}</p>
          <Countdown to={s.starts_at} refreshAt={state === "upcoming" ? opensAt : s.starts_at} units={t.units} />
        </div>
      )}
      {state === "live" && (
        <p className="mt-3 text-sm text-white/75">
          ⏱ {t.endsIn} <Countdown to={endsAt} units={t.units} compact refreshAt={endsAt} />
        </p>
      )}

      <div className="mt-5">
        {!s.can_join ? (
          <Locked s={s} locale={locale} />
        ) : classroom ? (
          <div className="live-classroom text-center">
            {open || teacher ? (
              <Link
                href={`/${locale}/live/${s.id}`}
                className="live-join inline-flex items-center gap-2 rounded-full bg-crimson-600 px-8 py-4 text-lg font-bold text-white shadow-lg hover:bg-crimson-700"
              >
                🏫 {teacher ? t.enterClassroomTeacher : t.enterClassroom}
              </Link>
            ) : (
              <p className="text-sm text-white/70">
                {t.classroomOpensSoon} {t.reminderNote}
              </p>
            )}
            <p className="mt-3 text-xs text-white/60">{t.classroomHint}</p>
          </div>
        ) : !open ? (
          <p className="text-center text-sm text-white/70">{embedUrl(s.join_url || "") ? t.embedSoon : t.linkOpensSoon} {t.reminderNote}</p>
        ) : embed ? (
          <>
            <LivePlayer src={embed} chatSrc={chat} title={s.title} labels={{ showChat: t.showChat, hideChat: t.hideChat }} />
            <p className="mt-2 text-xs text-white/60">{t.refreshHint}</p>
          </>
        ) : s.join_url ? (
          <div className="text-center">
            <a
              href={s.join_url}
              target="_blank"
              rel="noopener noreferrer"
              className="live-join inline-flex items-center gap-2 rounded-full bg-crimson-600 px-8 py-4 text-lg font-bold text-white shadow-lg hover:bg-crimson-700"
            >
              🔴 {t.join} <span aria-hidden>↗</span>
            </a>
          </div>
        ) : (
          <p className="text-center text-sm text-white/70">{t.linkOpensSoon}</p>
        )}
      </div>
    </div>
  );
}
