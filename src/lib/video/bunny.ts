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
