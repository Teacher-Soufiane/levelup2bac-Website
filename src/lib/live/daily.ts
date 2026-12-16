import "server-only";

/**
 * The site's live classroom runs on Daily (daily.co), free plan: 10,000
 * participant minutes a month (one student for one minute = 1 minute).
 * Needs DAILY_API_KEY in Vercel (Daily dashboard › Developers › API key).
 * No card is added to the Daily account, and the site stops opening the
 * classroom near the free limit (FREE_STOP), so it can never cost anything.
 */

const API = "https://api.daily.co/v1";
export const FREE_MINUTES = 10_000;
/** Above this, students get the "come back next month / use the link" message. */
export const FREE_STOP = 9_700;

export function dailyConfigured() {
  return Boolean(process.env.DAILY_API_KEY?.trim());
}

async function daily(path: string, init: RequestInit = {}) {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.DAILY_API_KEY!.trim()}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    cache: "no-store",
  });
  const body = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, body: body as Record<string, unknown> };
}

export function roomName(liveId: string) {
  return `lu-${liveId.toLowerCase()}`;
}

/** The Daily room of a live (made the first time), open until `until`. Returns its address. */
export async function ensureRoom(liveId: string, until: Date): Promise<string | null> {
  const name = roomName(liveId);
  const exp = Math.floor(until.getTime() / 1000);
  const properties = {
    exp,
    eject_at_room_exp: true,
    max_participants: 200,
    enable_chat: true,
    enable_advanced_chat: true,
    enable_people_ui: true,
    enable_hand_raising: true,
    enable_emoji_reactions: true,
    enable_prejoin_ui: true,
    enable_knocking: false,
    enable_screenshare: true,
    enable_pip_ui: true,
    enable_noise_cancellation_ui: true,
    start_audio_off: true,
    start_video_off: true,
    lang: "fr",
  };
  const found = await daily(`/rooms/${name}`);
  if (found.ok) {
    // Keep the room open as long as the live (the teacher may have moved the time).
    const cur = Number((found.body.config as { exp?: number } | undefined)?.exp ?? 0);
    if (cur !== exp) await daily(`/rooms/${name}`, { method: "POST", body: JSON.stringify({ properties }) });
    return String(found.body.url ?? "") || null;
  }
  const made = await daily("/rooms", { method: "POST", body: JSON.stringify({ name, privacy: "private", properties }) });
  return made.ok ? String(made.body.url ?? "") || null : null;
}

/** A pass for one person into the room: the teacher is the owner (can mute, remove, share the screen). */
export async function meetingToken(liveId: string, person: { id: string; name: string; teacher: boolean; lang: string }, until: Date) {
  const res = await daily("/meeting-tokens", {
    method: "POST",
    body: JSON.stringify({
      properties: {
        room_name: roomName(liveId),
        user_id: person.id,
        user_name: person.name.slice(0, 60),
        is_owner: person.teacher,
        exp: Math.floor(until.getTime() / 1000),
        eject_at_token_exp: true,
        enable_screenshare: person.teacher,
        start_audio_off: !person.teacher,
        start_video_off: !person.teacher,
        lang: person.lang,
      },
    }),
  });
  return res.ok ? String(res.body.token ?? "") || null : null;
}

/**
 * Participant minutes used since the 1st of this month (UTC), from Daily's
 * meeting history. Null when Daily can't be reached.
 */
export async function minutesThisMonth(): Promise<number | null> {
  if (!dailyConfigured()) return null;
  const now = new Date();
  const start = Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) / 1000);
  let seconds = 0;
  let cursor = "";
  for (let page = 0; page < 20; page++) {
    const r = await daily(`/meetings?timeframe_start=${start}&limit=100${cursor ? `&starting_after=${cursor}` : ""}`);
    if (!r.ok) return null;
    const data = (r.body.data ?? []) as { id: string; participants?: { duration?: number }[] }[];
    for (const m of data) for (const p of m.participants ?? []) seconds += Number(p.duration) || 0;
    if (data.length < 100) break;
    cursor = data[data.length - 1].id;
  }
  return Math.round(seconds / 60);
}
