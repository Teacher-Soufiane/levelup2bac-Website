import { headers } from "next/headers";

const PRODUCTION_URL = "https://www.levelup2bac.com";

/** The configured public address, ignoring a localhost value once deployed. */
function configuredUrl(): string | undefined {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  const deployed = Boolean(process.env.VERCEL_ENV);
  if (fromEnv && !(deployed && /\/\/(localhost|127\.0\.0\.1)(:|$)/.test(fromEnv))) return fromEnv;
  return undefined;
}

/** Public address for search engines and sharing previews (no request needed). */
export function publicSiteUrl(): string {
  return configuredUrl() ?? PRODUCTION_URL;
}

/**
 * Absolute address of the site, used in email links and shareable links.
 * Prefers NEXT_PUBLIC_SITE_URL, but never trusts a localhost value once deployed
 * (a copy of .env.example pasted into Vercel would otherwise send students to
 * localhost). Falls back to the address the request came in on.
 */
export async function siteOrigin(): Promise<string> {
  const fromEnv = configuredUrl();
  if (fromEnv) return fromEnv;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}
