/**
 * Activity types: how each one is grouped in the "Add activity" picker, its
 * colour and icon, and helpers to read the links teachers paste.
 * Safe to import from both server and browser code.
 */

export type ActivityKind = "video" | "youtube" | "audio" | "pdf" | "presentation" | "file" | "quiz" | "exam" | "text" | "embed";
export type ActivityCategory = "media" | "assessment" | "content";

export const ACTIVITY_CATEGORIES: { id: ActivityCategory; kinds: ActivityKind[] }[] = [
  { id: "media", kinds: ["video", "youtube", "audio", "pdf", "presentation", "file"] },
  { id: "assessment", kinds: ["quiz", "exam"] },
  { id: "content", kinds: ["text", "embed"] },
];
export const ACTIVITY_KINDS: ActivityKind[] = ACTIVITY_CATEGORIES.flatMap((c) => c.kinds);

export function isActivityKind(v: string): v is ActivityKind {
  return (ACTIVITY_KINDS as string[]).includes(v);
}

/** Tile colours per category (icon background, icon colour). */
export const CATEGORY_STYLE: Record<ActivityCategory, string> = {
  media: "bg-navy-800 text-white",
  assessment: "bg-crimson-600 text-white",
  content: "bg-gold-400 text-navy-950",
};
export function categoryOf(kind: ActivityKind): ActivityCategory {
  return ACTIVITY_CATEGORIES.find((c) => c.kinds.includes(kind))!.id;
}

/** Kinds whose main content is an uploaded file. */
export const FILE_KINDS: ActivityKind[] = ["pdf", "presentation", "audio", "file"];
/** Kinds that show the questions editor (video questions and/or an end quiz). */
export const QUESTION_KINDS: ActivityKind[] = ["video", "quiz", "exam"];

export const ACCEPT: Partial<Record<ActivityKind, string>> = {
  pdf: "application/pdf,.pdf",
  presentation: ".ppt,.pptx,.odp,.pps,.ppsx",
  audio: "audio/*,.mp3,.m4a,.wav,.ogg",
};

/** The activity type that fits an uploaded file, from its name or type. */
export function kindForFile(name: string, mime: string): ActivityKind {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (ext === "pdf" || mime === "application/pdf") return "pdf";
  if (["ppt", "pptx", "odp", "pps", "ppsx"].includes(ext)) return "presentation";
  if (mime.startsWith("audio/") || ["mp3", "m4a", "wav", "ogg", "aac"].includes(ext)) return "audio";
  return "file";
}

/** The material the activity page shows inline for a file-based kind. */
export function primaryMaterial<T extends { file_name: string; mime_type: string }>(kind: ActivityKind, materials: T[]) {
  if (kind === "pdf") return materials.find((m) => kindForFile(m.file_name, m.mime_type) === "pdf") ?? null;
  if (kind === "presentation") return materials.find((m) => kindForFile(m.file_name, m.mime_type) === "presentation") ?? null;
  if (kind === "audio") return materials.find((m) => kindForFile(m.file_name, m.mime_type) === "audio") ?? null;
  return null;
}

/** YouTube video id from a link, a short link or an embed code. */
export function parseYouTubeId(input: string): string | null {
  const v = input.trim();
  if (/^[\w-]{11}$/.test(v)) return v;
  const m = v.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})/i);
  return m ? m[1] : null;
}

// ---------------------------------------------------------------------------
// Videos hosted on Wistia or Vimeo (the teacher's existing library). Stored in
// lessons.media_url as "wistia:<id>" or "vimeo:<id>" / "vimeo:<id>/<hash>".
// ---------------------------------------------------------------------------

export type VideoHost = "wistia" | "vimeo";
export type ExternalVideo = { host: VideoHost; id: string; hash?: string };

/** Reads a pasted Wistia/Vimeo link, embed code or ID. */
export function parseExternalVideo(host: VideoHost, input: string): ExternalVideo | null {
  const v = input.trim().replace(/&amp;/g, "&");
  if (host === "wistia") {
    if (/^[a-z0-9]{10}$/i.test(v)) return { host, id: v.toLowerCase() };
    const m = v.match(/(?:wistia\.(?:com|net|io)\/(?:medias|embed\/iframe|embed\/medias)\/|wistia_async_|wvideo=|wmediaid=)([a-z0-9]{10})(?![a-z0-9])/i);
    return m ? { host, id: m[1].toLowerCase() } : null;
  }
  if (/^\d{6,12}$/.test(v)) return { host, id: v };
  const player = v.match(/player\.vimeo\.com\/video\/(\d{6,12})(?:[^"'\s]*?[?&]h=([0-9a-f]{6,20}))?/i);
  if (player) return { host, id: player[1], ...(player[2] ? { hash: player[2].toLowerCase() } : {}) };
  const page = v.match(/vimeo\.com\/(?:[^"'\s]*\/)?(\d{6,12})(?:\/([0-9a-f]{6,20}))?(?![\d])/i);
  return page ? { host, id: page[1], ...(page[2] ? { hash: page[2].toLowerCase() } : {}) } : null;
}

export function encodeExternalVideo(v: ExternalVideo) {
  return `${v.host}:${v.id}${v.hash ? `/${v.hash}` : ""}`;
}

/** Decodes lessons.media_url; null when it isn't a Wistia/Vimeo video. */
export function readExternalVideo(media: string | null | undefined): ExternalVideo | null {
  const m = (media ?? "").match(/^(wistia):([a-z0-9]{10})$|^(vimeo):(\d{6,12})(?:\/([0-9a-f]{6,20}))?$/);
  if (!m) return null;
  return m[1] ? { host: "wistia", id: m[2] } : { host: "vimeo", id: m[4], ...(m[5] ? { hash: m[5] } : {}) };
}

/** Player address for an external video. */
export function externalVideoSrc(v: ExternalVideo) {
  if (v.host === "wistia") return `https://fast.wistia.net/embed/iframe/${v.id}?seo=false&videoFoam=false&playerColor=1d2b6b`;
  const url = new URL(`https://player.vimeo.com/video/${v.id}`);
  if (v.hash) url.searchParams.set("h", v.hash);
  url.searchParams.set("dnt", "1");
  url.searchParams.set("title", "0");
  url.searchParams.set("byline", "0");
  url.searchParams.set("portrait", "0");
  return url.toString();
}

/** An https address from a pasted address or <iframe src="…"> code; null if not https. */
export function parseEmbedUrl(input: string): string | null {
  const v = input.trim();
  const src = v.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i)?.[1] ?? v;
  try {
    const url = new URL(src.replace(/&amp;/g, "&"));
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

/** SVG path data for each activity icon (24×24, stroked). */
export const ACTIVITY_ICON: Record<ActivityKind, string> = {
  video: "M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5zM10 9l5 3-5 3z",
  youtube: "M3 8.5C3 6.6 4.6 5 6.5 5h11C19.4 5 21 6.6 21 8.5v7c0 1.9-1.6 3.5-3.5 3.5h-11A3.5 3.5 0 0 1 3 15.5zM10.5 9.5v5l4-2.5z",
  audio: "M4 10v4h3.5L12 18V6L7.5 10zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11",
  pdf: "M7 3h7l5 5v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM14 3v5h5M9 13h6M9 16.5h4",
  presentation: "M3 4h18M5 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4M12 15v3M8.5 21l3.5-3 3.5 3M8.5 11.5l2.5-2.5 2 2 2.5-3",
  file: "M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14",
  quiz: "M4 6h9M4 12h9M4 18h9M16 6.5l1.5 1.5L20.5 5M16 12.5l1.5 1.5 3-3M16 18.5l1.5 1.5 3-3",
  exam: "M8 4h8v3H8zM6 5.5H5a1 1 0 0 0-1 1V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6.5a1 1 0 0 0-1-1h-1M8.5 13.5l2.5 2.5 4.5-5",
  text: "M5 5h14M5 9.5h14M5 14h14M5 18.5h9",
  embed: "M8.5 8 4.5 12l4 4M15.5 8l4 4-4 4M13.5 5.5l-3 13",
};

/** "27:28" or "1:02:03" for a video length. */
export function formatClock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const mm = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(mm).padStart(2, "0")}:${ss}` : `${mm}:${ss}`;
}

// ---------------------------------------------------------------------------
// Topics: what an activity is about (vocabulary, grammar…). Each topic has its
// own colour and icon in the course outline.
// ---------------------------------------------------------------------------

export type Topic = "vocabulary" | "functions" | "listening" | "reading" | "grammar" | "writing" | "speaking" | "verbs" | "test" | "video" | "general";
export const TOPICS: Exclude<Topic, "general">[] = ["vocabulary", "functions", "listening", "reading", "grammar", "writing", "speaking", "verbs", "test", "video"];

export function isTopic(v: string): v is Topic {
  return v === "general" || (TOPICS as string[]).includes(v);
}

/** Tile background + ring, and icon colour, per topic. */
export const TOPIC_STYLE: Record<Exclude<Topic, "general">, { tile: string; icon: string; solid: string }> = {
  vocabulary: { tile: "bg-violet-100 ring-violet-200", icon: "text-violet-700", solid: "bg-violet-600" },
  functions: { tile: "bg-teal-100 ring-teal-200", icon: "text-teal-700", solid: "bg-teal-600" },
  listening: { tile: "bg-sky-100 ring-sky-200", icon: "text-sky-700", solid: "bg-sky-600" },
  reading: { tile: "bg-emerald-100 ring-emerald-200", icon: "text-emerald-700", solid: "bg-emerald-600" },
  grammar: { tile: "bg-rose-100 ring-rose-200", icon: "text-rose-700", solid: "bg-rose-600" },
  writing: { tile: "bg-amber-100 ring-amber-300", icon: "text-amber-700", solid: "bg-amber-500" },
  speaking: { tile: "bg-fuchsia-100 ring-fuchsia-200", icon: "text-fuchsia-700", solid: "bg-fuchsia-600" },
  verbs: { tile: "bg-orange-100 ring-orange-200", icon: "text-orange-700", solid: "bg-orange-500" },
  test: { tile: "bg-navy-100 ring-navy-700/20", icon: "text-navy-800", solid: "bg-navy-800" },
  video: { tile: "bg-lime-100 ring-lime-300", icon: "text-lime-700", solid: "bg-lime-600" },
};

/** SVG path data per topic (24×24, stroked). */
export const TOPIC_ICON: Record<Exclude<Topic, "general">, string> = {
  vocabulary: "M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5zM5 20.5A2.5 2.5 0 0 0 7.5 23H19M9.5 13.5l2.5-6.5 2.5 6.5M10.3 11.5h3.4",
  functions: "M3.5 5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H8.5l-3 2.5V13h-2a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM17.5 9h3a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-1.5v2.5l-3-2.5h-4a1 1 0 0 1-1-1v-1",
  listening: "M4 15v-3a8 8 0 0 1 16 0v3M4 15.5A2.5 2.5 0 0 1 6.5 13H8v7H6.5A2.5 2.5 0 0 1 4 17.5zM20 15.5a2.5 2.5 0 0 0-2.5-2.5H16v7h1.5a2.5 2.5 0 0 0 2.5-2.5z",
  reading: "M2.5 5.5C5.5 4.5 9 4.7 12 6.7c3-2 6.5-2.2 9.5-1.2v13c-3-1-6.5-.8-9.5 1.2-3-2-6.5-2.2-9.5-1.2zM12 6.7v13",
  grammar: "M8.5 4.5h3v1.8a1.7 1.7 0 0 0 3.4 0V4.5h3.6a1 1 0 0 1 1 1v3.6h-1.8a1.7 1.7 0 0 0 0 3.4h1.8v3.6a1 1 0 0 1-1 1h-3.6v-1.8a1.7 1.7 0 0 0-3.4 0v1.8H8.5a1 1 0 0 1-1-1v-3.6H5.7a1.7 1.7 0 0 1 0-3.4h1.8V5.5a1 1 0 0 1 1-1z",
  writing: "M15.5 3.5l5 5L9 20H4v-5zM13 6l5 5M4 20l4.5-1",
  speaking: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4M9 21h6",
  verbs: "M4 7h11M12 4l3 3-3 3M20 17H9M12 14l-3 3 3 3M19 7h1M4 17h1",
  test: "M12 3l2.1 1.5 2.6-.1.8 2.5 2.1 1.5-.8 2.5.8 2.5-2.1 1.5-.8 2.5-2.6-.1L12 21l-2.1-1.5-2.6.1-.8-2.5-2.1-1.5.8-2.5-.8-2.5 2.1-1.5.8-2.5 2.6.1zM9 12.2l2 2 4-4.2",
  video: "M3.5 5h17a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 21h8M12 17v4M10 8.5v5l4.5-2.5z",
};

const TOPIC_WORDS: [Exclude<Topic, "general">, RegExp][] = [
  ["test", /(?<![a-z])(test|correction|corrig|contr[oô]le|exam)|تصحيح|فرض|امتحان/i],
  ["verbs", /(?<![a-z])(verbs?|verbes?|conjugai)|أفعال|الأفعال/i],
  ["vocabulary", /(?<![a-z])(vocab|lexi|words?|mots)|مفردات/i],
  ["functions", /(?<![a-z])(functions?|fonctions?|expressions?|communication)|وظائف|تعابير/i],
  ["listening", /(?<![a-z])(listen|écoute|ecoute|audio|compréhension orale)|استماع|سماع/i],
  ["reading", /(?<![a-z])(read|lecture|compréhension écrite|texte)|قراءة|نص/i],
  ["grammar", /(?<![a-z])(grammar|grammaire|tense|temps|gerund|infinitive|conditional|passive)|قواعد|نحو/i],
  ["writing", /(?<![a-z])(writ|écri|ecri|rédaction|redaction|paragraph|essay|production)|كتابة|تعبير كتابي|إنشاء/i],
  ["speaking", /(?<![a-z])(speak|oral|parler|pronunciation|prononciation)|تحدث|محادثة|شفهي/i],
  ["video", /(?<![a-z])(vid[eé]o|lesson video|cours vid)|فيديو/i],
];

/** Topic guessed from an activity title, e.g. "Grammar: Gerund & Infinitive" -> grammar. */
export function guessTopic(title: string): Exclude<Topic, "general"> | null {
  for (const [topic, re] of TOPIC_WORDS) if (re.test(title)) return topic;
  return null;
}

/**
 * The topic each activity of a unit is shown with: the one the teacher chose,
 * else a guess from its title. A practice quiz with no topic of its own takes
 * the topic of the activity just before it ("Vocabulary" video, then "Practice-1"),
 * and a video with no topic gets the video icon.
 */
export function effectiveTopics<T extends { id: string; title: string; kind: ActivityKind; topic?: string | null }>(items: T[]) {
  const out = new Map<string, Exclude<Topic, "general"> | null>();
  let previous: Exclude<Topic, "general"> | null = null;
  for (const item of items) {
    let t: Exclude<Topic, "general"> | null;
    if (item.topic === "general") t = null;
    else if (item.topic && isTopic(item.topic)) t = item.topic as Exclude<Topic, "general">;
    else
      t =
        guessTopic(item.title) ??
        (["quiz", "exam", "embed"].includes(item.kind) ? previous : ["video", "youtube"].includes(item.kind) ? "video" : null);
    out.set(item.id, t);
    if (t) previous = t;
  }
  return out;
}
