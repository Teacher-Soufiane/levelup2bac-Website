/** Live session links: which service a link belongs to, and how to show it on the site. */

export type LiveProvider = "youtube" | "facebook" | "meet" | "zoom" | "instagram" | "bunny" | "other";

export const PROVIDER_NAMES: Record<LiveProvider, string> = {
  youtube: "YouTube",
  facebook: "Facebook",
  meet: "Google Meet",
  zoom: "Zoom",
  instagram: "Instagram",
  bunny: "Video",
  other: "Link",
};

function parse(url: string): URL | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" ? u : null;
  } catch {
    return null;
  }
}

export function providerOf(url: string): LiveProvider | null {
  const u = parse(url);
  if (!u) return null;
  const h = u.hostname.replace(/^(www|m)\./, "");
  if (h === "youtube.com" || h === "youtu.be" || h === "youtube-nocookie.com") return "youtube";
  if (h === "facebook.com" || h === "fb.watch" || h === "web.facebook.com") return "facebook";
  if (h === "meet.google.com") return "meet";
  if (h === "zoom.us" || h.endsWith(".zoom.us")) return "zoom";
  if (h === "instagram.com") return "instagram";
  if (h === "iframe.mediadelivery.net") return "bunny";
  return "other";
}

/** The YouTube video id of a watch / live / short / embed link. */
export function youtubeId(url: string): string | null {
  const u = parse(url);
  if (!u || providerOf(url) !== "youtube") return null;
  let id: string | null = null;
  if (u.hostname.endsWith("youtu.be")) id = u.pathname.split("/")[1] ?? null;
  else if (u.searchParams.get("v")) id = u.searchParams.get("v");
  else {
    const m = u.pathname.match(/^\/(?:live|embed|shorts)\/([^/?#]+)/);
    id = m?.[1] ?? null;
  }
  return id && /^[A-Za-z0-9_-]{6,20}$/.test(id) ? id : null;
}

/** An address to put in an <iframe> on the site, or null when the link only opens outside (Meet, Zoom, Instagram...). */
export function embedUrl(url: string): string | null {
  const p = providerOf(url);
  if (p === "youtube") {
    const id = youtubeId(url);
    return id ? `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1` : null;
  }
  if (p === "facebook") {
    return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&width=1280`;
  }
  if (p === "bunny") {
    const u = parse(url)!;
    const path = u.pathname.replace(/^\/play\//, "/embed/");
    return path.startsWith("/embed/") ? `https://iframe.mediadelivery.net${path}?autoplay=false&preload=false` : null;
  }
  return null;
}

/** YouTube's live chat beside the video (works while the live is on and chat is allowed). */
export function youtubeChatUrl(url: string, host: string): string | null {
  const id = youtubeId(url);
  return id && /^[a-z0-9.-]+$/i.test(host) ? `https://www.youtube.com/live_chat?v=${id}&embed_domain=${host}` : null;
}

// ---------------------------------------------------------------------------
// Morocco time. Lives are typed and shown in Africa/Casablanca time (it moves an
// hour during Ramadan, which Intl knows).
// ---------------------------------------------------------------------------
export const LIVE_TZ = "Africa/Casablanca";

function partsIn(date: Date) {
  const f = new Intl.DateTimeFormat("en-GB", {
    timeZone: LIVE_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(date)) o[p.type] = p.value;
  return o;
}

/** "2026-12-20" + "20:30" in Morocco → the instant (UTC). Null when not a real date. */
export function moroccoToUtc(date: string, time: string): Date | null {
  const d = date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const t = time.match(/^(\d{2}):(\d{2})$/);
  if (!d || !t) return null;
  const asUtc = Date.UTC(+d[1], +d[2] - 1, +d[3], +t[1], +t[2]);
  let guess = asUtc;
  for (let i = 0; i < 2; i++) {
    const p = partsIn(new Date(guess));
    const shown = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
    guess += asUtc - shown;
  }
  const out = new Date(guess);
  return Number.isNaN(out.getTime()) ? null : out;
}

/** An instant → { date: "YYYY-MM-DD", time: "HH:MM" } in Morocco. */
export function utcToMorocco(iso: string) {
  const p = partsIn(new Date(iso));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

export function liveWhen(iso: string, locale: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long" }) {
  return new Date(iso).toLocaleDateString(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-FR" : "en-GB", { ...opts, timeZone: LIVE_TZ });
}

export function liveTime(iso: string) {
  return utcToMorocco(iso).time;
}

/**
 * A ready WhatsApp message (always Arabic) announcing a live, for the teacher to
 * send to their own group or channel: WhatsApp opens and they pick where.
 */
export function whatsappShareUrl(live: { title: string; starts_at: string; duration_minutes: number; audience: string }, site: string) {
  const lines = [
    "🔴 لايف مباشر مع الأستاذ",
    "",
    `📌 ${live.title}`,
    `📅 ${liveWhen(live.starts_at, "ar")} مع ${liveTime(live.starts_at)} (بتوقيت المغرب)`,
    `⏱ ${live.duration_minutes} دقيقة`,
    ...(live.audience === "everyone" ? ["🎁 مفتوح لجميع التلاميذ"] : []),
    "",
    "دخل من هنا فالوقت 👇",
    `${site}/ar/live`,
  ];
  return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
}
