import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { requireProfile } from "@/lib/auth";
import { classroomWindow, getLiveSessions } from "@/lib/live/data";
import { liveStrings } from "@/lib/live/strings";
import { dailyConfigured, ensureRoom, FREE_STOP, meetingToken, minutesThisMonth } from "@/lib/live/daily";
import { Classroom } from "@/components/live/classroom";

export async function generateMetadata({ params }: PageProps<"/[locale]/live/[id]">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: liveStrings(locale).classroomName } : {};
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The site's live classroom for one live session: video call (Daily) + the teacher's whiteboard. */
export default async function ClassroomPage({ params }: PageProps<"/[locale]/live/[id]">) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !UUID_RE.test(id)) notFound();
  const profile = await requireProfile(locale);
  const t = liveStrings(locale);
  const s = (await getLiveSessions())?.find((x) => x.id === id);
  if (!s || !s.classroom) notFound();
  if (!s.can_join) redirect(`/${locale}/live`);

  const teacher = profile.role === "admin";
  const win = classroomWindow(s);
  const open = teacher || win.open;

  let problem: string | null = null;
  let roomUrl: string | null = null;
  let token: string | null = null;
  if (!open) problem = t.roomClosed;
  else if (!dailyConfigured()) problem = teacher ? t.roomNoKey : t.roomNotReady;
  else {
    if (!teacher) {
      const used = await minutesThisMonth();
      if (used !== null && used >= FREE_STOP) problem = t.roomLimit;
    }
    if (!problem) {
      // The teacher may open the room early to get ready; it stays open until 30 minutes after the end.
      const until = new Date(teacher ? Math.max(win.closesAt, win.now + 3 * 3600_000) : win.closesAt);
      roomUrl = await ensureRoom(id, until);
      if (roomUrl) {
        token = await meetingToken(
          id,
          { id: profile.id, name: profile.full_name?.trim() || profile.email.split("@")[0], teacher, lang: locale === "en" ? "en" : "fr" },
          until,
        );
      }
      if (!roomUrl || !token) problem = t.roomNotReady;
    }
  }

  return (
    <div className="classroom-page min-h-[calc(100dvh-4rem)] bg-[#0a1a47] text-white">
      <div className="mx-auto flex max-w-[110rem] flex-wrap items-center gap-x-4 gap-y-1 px-3 py-2 sm:px-5">
        <Link href={`/${locale}/live`} className="text-sm font-semibold text-white/75 hover:text-white">
          <span className="rtl:hidden">←</span>
          <span className="ltr:hidden">→</span> {t.roomBack}
        </Link>
        <h1 className="min-w-0 flex-1 truncate font-display text-lg font-semibold" dir="auto">
          🏫 {s.title}
        </h1>
      </div>
      {problem || !roomUrl || !token ? (
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p role="alert" className="rounded-2xl bg-white/10 px-5 py-6 text-white/90">
            {problem}
          </p>
        </div>
      ) : (
        <Classroom
          liveId={id}
          src={`${roomUrl}?t=${encodeURIComponent(token)}`}
          teacher={teacher}
          title={s.title}
          strings={{
            board: t.roomBoard,
            video: t.roomVideo,
            record: t.roomRecord,
            stopRecord: t.roomStopRecord,
            recording: t.roomRecording,
            recordHint: t.roomRecordHint,
            recordUnsupported: t.roomRecordUnsupported,
            recordSaved: t.roomRecordSaved,
            leaveWarn: t.roomLeaveWarn,
            pen: t.boardPen,
            eraser: t.boardEraser,
            undo: t.boardUndo,
            clear: t.boardClear,
            clearConfirm: t.boardClearConfirm,
            show: t.boardShow,
            hide: t.boardHide,
            waiting: t.boardWaiting,
            tips: t.roomTips,
          }}
        />
      )}
    </div>
  );
}
