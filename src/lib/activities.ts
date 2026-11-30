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
