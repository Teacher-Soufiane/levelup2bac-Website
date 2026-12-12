import "server-only";
import { createHash } from "node:crypto";

/**
 * Bunny Stream helpers. Videos are uploaded in the Bunny dashboard; lessons
 * store only the video's GUID. Each time a student opens a lesson we build a
 * short-lived signed player URL, so a copied link stops working after it expires.
 *
 * Requires "Embed view token authentication" to be enabled on the Bunny library,
 * and the site's domain in the library's "Allowed domains".
 */

const GUID_RE = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
/** How long a signed player link stays valid. Long enough to watch a lesson. */
export const SIGNED_URL_TTL_SECONDS = 4 * 60 * 60;

/** Env values pasted by hand can carry spaces or quotes: strip them. */
const env = (name: string) => (process.env[name] ?? "").trim().replace(/^["']+|["']+$/g, "").trim();

export const bunnyLibraryId = env("BUNNY_STREAM_LIBRARY_ID");
const bunnyTokenKey = env("BUNNY_STREAM_TOKEN_KEY");
/**
 * Player host. Bunny's current player lives on player.mediadelivery.net: the older
 * iframe.mediadelivery.net player ignores setPlaybackRate, so the speed menu did nothing.
 * Only overridden for automated tests, which use a local stand-in player.
 */
const embedBase = (process.env.BUNNY_EMBED_BASE || "https://player.mediadelivery.net/embed").replace(/\/$/, "");

export const isBunnyConfigured = /^\d+$/.test(bunnyLibraryId);
export const isBunnyTokenAuthOn = Boolean(bunnyTokenKey);

/** Pulls a Bunny video GUID out of a pasted GUID, player link or dashboard link. */
export function parseVideoId(input: string): string | null {
  const match = input.trim().match(GUID_RE);
  return match ? match[0].toLowerCase() : null;
}

/** Bunny's embed token: SHA256 hex of (token key + video id + expiry). */
export function bunnyEmbedToken(tokenKey: string, videoId: string, expires: number) {
  return createHash("sha256").update(tokenKey + videoId + String(expires)).digest("hex");
}

export function signedPlayerUrl(videoId: string, now = Date.now()) {
  if (!isBunnyConfigured) return null;
  const url = new URL(`${embedBase}/${bunnyLibraryId}/${videoId}`);
  url.searchParams.set("autoplay", "false");
  url.searchParams.set("preload", "true");
  url.searchParams.set("responsive", "true");
  if (bunnyTokenKey) {
    const expires = Math.floor(now / 1000) + SIGNED_URL_TTL_SECONDS;
    url.searchParams.set("token", bunnyEmbedToken(bunnyTokenKey, videoId, expires));
    url.searchParams.set("expires", String(expires));
  }
  return url.toString();
}

// ---------------------------------------------------------------------------
// Uploads: the browser sends the file straight to Bunny with the resumable TUS
// protocol, so large videos (several GB) never pass through our server. The
// server only creates the video and signs a time-limited upload permission.
// ---------------------------------------------------------------------------

const bunnyApiKey = env("BUNNY_STREAM_API_KEY");
/** API and upload hosts. Only overridden for automated tests. */
const apiBase = (process.env.BUNNY_API_BASE || "https://video.bunnycdn.com").replace(/\/$/, "");
const tusEndpoint = process.env.BUNNY_TUS_ENDPOINT || "https://video.bunnycdn.com/tusupload";
/** How long an upload permission stays valid (a 4 GB file on a slow line takes hours). */
const UPLOAD_TTL_SECONDS = 24 * 60 * 60;

export const isBunnyUploadConfigured = isBunnyConfigured && Boolean(bunnyApiKey);

export type UploadTicket = { videoId: string; libraryId: string; expire: number; signature: string; endpoint: string };

/** SHA256 hex of (library id + API key + expiry + video id), as Bunny's TUS endpoint expects. */
export function bunnyUploadSignature(libraryId: string, apiKey: string, expire: number, videoId: string) {
  return createHash("sha256").update(libraryId + apiKey + String(expire) + videoId).digest("hex");
}

function signTicket(videoId: string, now = Date.now()): UploadTicket {
  const expire = Math.floor(now / 1000) + UPLOAD_TTL_SECONDS;
  return { videoId, libraryId: bunnyLibraryId, expire, signature: bunnyUploadSignature(bunnyLibraryId, bunnyApiKey, expire, videoId), endpoint: tusEndpoint };
}

/** Creates an empty video in the library and returns permission to upload its file. */
export async function createUploadTicket(title: string): Promise<UploadTicket | null> {
  if (!isBunnyUploadConfigured) return null;
  const res = await fetch(`${apiBase}/library/${bunnyLibraryId}/videos`, {
    method: "POST",
    headers: { AccessKey: bunnyApiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ title: title.slice(0, 200) || "Video" }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { guid?: string };
  const videoId = data.guid ? parseVideoId(data.guid) : null;
  return videoId ? signTicket(videoId) : null;
}

/** A fresh permission for a video already created (to resume an interrupted upload). */
export function renewUploadTicket(videoId: string) {
  return isBunnyUploadConfigured ? signTicket(videoId) : null;
}

export type BunnyVideoStatus = { state: "uploading" | "processing" | "ready" | "failed" | "missing"; progress: number; seconds: number | null };

/** Encoding state of a video, for the editor. */
export async function getBunnyVideoStatus(videoId: string): Promise<BunnyVideoStatus | null> {
  if (!isBunnyUploadConfigured) return null;
  const res = await fetch(`${apiBase}/library/${bunnyLibraryId}/videos/${videoId}`, {
    headers: { AccessKey: bunnyApiKey, Accept: "application/json" },
    cache: "no-store",
  });
  if (res.status === 404) return { state: "missing", progress: 0, seconds: null };
  if (!res.ok) return null;
  const v = (await res.json()) as { status?: number; encodeProgress?: number; length?: number };
  return { state: videoState(v.status), progress: Math.max(0, Math.min(100, v.encodeProgress ?? 0)), seconds: v.length ? Math.round(v.length) : null };
}

// ---------------------------------------------------------------------------
// Video library: every video in the Bunny Stream library, for the admin.
// ---------------------------------------------------------------------------

/** The library's CDN host (Bunny > Stream > API > CDN hostname), for thumbnails. Optional. */
const cdnHost = env("BUNNY_STREAM_CDN_HOSTNAME").replace(/^https?:\/\//, "").replace(/\/.*$/, "");
export const hasBunnyThumbnails = /^[\w.-]+$/.test(cdnHost);
/**
 * Optional: the pull zone's token authentication key (Bunny > Stream > library >
 * Security > CDN token authentication). Once that switch is on, every direct
 * file (video playlist, MP4, thumbnail) needs a signed link, so a video id seen
 * in the page can't be used to download the video. Set this key in Vercel at
 * the same time, so thumbnails keep showing.
 */
const cdnTokenKey = env("BUNNY_STREAM_CDN_TOKEN_KEY");
/** Signed thumbnail links stay the same for 30 days, so Vercel's image cache keeps working. */
const CDN_LINK_WINDOW_SECONDS = 30 * 24 * 60 * 60;

/** Bunny CDN basic token: URL-safe Base64 of SHA256(key + path + expiry). */
export function bunnyCdnToken(tokenKey: string, path: string, expires: number) {
  return createHash("sha256")
    .update(tokenKey + path + String(expires))
    .digest("base64")
    .replace(/\n/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=/g, "");
}

/** A direct file on the video CDN, signed when CDN token authentication is on. */
export function bunnyCdnUrl(path: string, now = Date.now()): string {
  const url = `https://${cdnHost}${path}`;
  if (!cdnTokenKey) return url;
  const expires = (Math.floor(now / 1000 / CDN_LINK_WINDOW_SECONDS) + 2) * CDN_LINK_WINDOW_SECONDS;
  return `${url}?token=${bunnyCdnToken(cdnTokenKey, path, expires)}&expires=${expires}`;
}

/** The video's own preview image on Bunny, used when the teacher hasn't added a picture. */
export function bunnyFrameUrl(videoId: string | null | undefined): string | null {
  return hasBunnyThumbnails && videoId && /^[0-9a-f-]{36}$/i.test(videoId) ? bunnyCdnUrl(`/${videoId}/thumbnail.jpg`) : null;
}

export type LibraryVideo = {
  id: string;
  title: string;
  seconds: number | null;
  bytes: number;
  state: BunnyVideoStatus["state"];
  progress: number;
  uploadedAt: string | null;
  thumbnail: string | null;
};

type RawVideo = {
  guid?: string;
  title?: string;
  length?: number;
  storageSize?: number;
  status?: number;
  encodeProgress?: number;
  dateUploaded?: string;
  thumbnailFileName?: string;
};

function videoState(status: number | undefined): BunnyVideoStatus["state"] {
  // Bunny: 0 created, 1 uploaded, 2 processing, 3 transcoding, 4 finished, 5 error, 6 upload failed
  return status === 4 ? "ready" : status === 5 || status === 6 ? "failed" : status === 0 ? "uploading" : "processing";
}

function toLibraryVideo(v: RawVideo): LibraryVideo | null {
  const id = v.guid ? parseVideoId(v.guid) : null;
  if (!id) return null;
  return {
    id,
    title: v.title || id,
    seconds: v.length ? Math.round(v.length) : null,
    bytes: v.storageSize ?? 0,
    state: videoState(v.status),
    progress: Math.max(0, Math.min(100, v.encodeProgress ?? 0)),
    uploadedAt: v.dateUploaded ?? null,
    thumbnail: hasBunnyThumbnails && v.status === 4 ? bunnyCdnUrl(`/${id}/${encodeURIComponent(v.thumbnailFileName || "thumbnail.jpg")}`) : null,
  };
}

function apiHeaders() {
  return { AccessKey: bunnyApiKey, Accept: "application/json" };
}

/** One page of the library, newest first. Null when the API key isn't set or Bunny can't be reached. */
export async function listBunnyVideos({ page = 1, perPage = 24, search = "" }: { page?: number; perPage?: number; search?: string } = {}) {
  if (!isBunnyUploadConfigured) return null;
  const url = new URL(`${apiBase}/library/${bunnyLibraryId}/videos`);
  url.searchParams.set("page", String(Math.max(1, Math.floor(page))));
  url.searchParams.set("itemsPerPage", String(perPage));
  url.searchParams.set("orderBy", "date");
  if (search) url.searchParams.set("search", search.slice(0, 100));
  try {
    const res = await fetch(url, { headers: apiHeaders(), cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { totalItems?: number; items?: RawVideo[] };
    const items = (data.items ?? []).map(toLibraryVideo).filter((v): v is LibraryVideo => Boolean(v));
    return { items, total: data.totalItems ?? items.length };
  } catch {
    return null;
  }
}

/**
 * Why the library can't be listed, in words the teacher can act on:
 * "key" = Bunny refuses the API key, "library" = no library with that ID, "down" = Bunny didn't answer.
 */
export async function bunnyProblem(): Promise<"key" | "library" | "down"> {
  try {
    const res = await fetch(`${apiBase}/library/${bunnyLibraryId}/videos?page=1&itemsPerPage=1`, { headers: apiHeaders(), cache: "no-store" });
    return res.status === 401 || res.status === 403 ? "key" : res.status === 404 ? "library" : "down";
  } catch {
    return "down";
  }
}

export async function renameBunnyVideo(videoId: string, title: string) {
  if (!isBunnyUploadConfigured) return false;
  const res = await fetch(`${apiBase}/library/${bunnyLibraryId}/videos/${videoId}`, {
    method: "POST",
    headers: { ...apiHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ title: title.slice(0, 200) }),
    cache: "no-store",
  });
  return res.ok;
}

/** Replaces the video's poster picture (shown before it starts and in the library). */
export async function setBunnyThumbnail(videoId: string, image: Blob) {
  if (!isBunnyUploadConfigured) return false;
  try {
    const res = await fetch(`${apiBase}/library/${bunnyLibraryId}/videos/${videoId}/thumbnail`, {
      method: "POST",
      headers: { ...apiHeaders(), "Content-Type": image.type || "image/jpeg" },
      body: Buffer.from(await image.arrayBuffer()),
      cache: "no-store",
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function deleteBunnyVideo(videoId: string) {
  if (!isBunnyUploadConfigured) return false;
  const res = await fetch(`${apiBase}/library/${bunnyLibraryId}/videos/${videoId}`, { method: "DELETE", headers: apiHeaders(), cache: "no-store" });
  return res.ok || res.status === 404;
}
