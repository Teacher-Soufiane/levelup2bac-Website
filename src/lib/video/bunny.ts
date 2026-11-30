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

export const bunnyLibraryId = process.env.BUNNY_STREAM_LIBRARY_ID ?? "";
const bunnyTokenKey = process.env.BUNNY_STREAM_TOKEN_KEY ?? "";
/** Player host. Only overridden for automated tests, which use a local stand-in player. */
const embedBase = (process.env.BUNNY_EMBED_BASE || "https://iframe.mediadelivery.net/embed").replace(/\/$/, "");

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

const bunnyApiKey = process.env.BUNNY_STREAM_API_KEY ?? "";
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
  // Bunny: 0 created, 1 uploaded, 2 processing, 3 transcoding, 4 finished, 5 error, 6 upload failed
  const state = v.status === 4 ? "ready" : v.status === 5 || v.status === 6 ? "failed" : v.status === 0 ? "uploading" : "processing";
  return { state, progress: Math.max(0, Math.min(100, v.encodeProgress ?? 0)), seconds: v.length ? Math.round(v.length) : null };
}
