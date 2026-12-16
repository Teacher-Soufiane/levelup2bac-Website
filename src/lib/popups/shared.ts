/** Popups: page keys and types shared by Admin > Popups and the popup window on the site. */

export const POPUP_PAGES = ["all", "home", "courses", "dashboard", "lessons", "live", "bac_tools", "games"] as const;
export type PopupPage = (typeof POPUP_PAGES)[number];

export const POPUP_TRIGGERS = ["load", "delay", "scroll", "exit"] as const;
export type PopupTrigger = (typeof POPUP_TRIGGERS)[number];

export const POPUP_AUDIENCES = ["everyone", "visitors", "students", "not_enrolled", "enrolled"] as const;
export type PopupAudience = (typeof POPUP_AUDIENCES)[number];

export const POPUP_FREQUENCIES = ["once", "daily", "session", "always"] as const;
export type PopupFrequency = (typeof POPUP_FREQUENCIES)[number];

/** A popup as the site gets it from site_popups_active(). */
export type ActivePopup = {
  id: string;
  version: number;
  title: string;
  body: string;
  image_path: string | null;
  button_label: string;
  button_url: string;
  coupon_code: string;
  video_url: string;
  video_vertical: boolean;
  pages: string[];
  trigger: PopupTrigger;
  delay_seconds: number;
  frequency: PopupFrequency;
};

/**
 * Which kind of page a path is ("/ar", "/fr/courses/…" …), or null for pages
 * where popups never show (admin, sign-in, checkout of a payment, devices).
 */
export function pageOfPath(pathname: string): PopupPage | "other" | null {
  const parts = pathname.split("/").filter(Boolean);
  const section = parts[1] ?? "";
  if (parts.length <= 1) return "home";
  switch (section) {
    case "admin":
    case "login":
    case "signup":
    case "forgot-password":
    case "reset-password":
    case "devices":
      return null;
    case "courses":
      return "courses";
    case "dashboard":
      return "dashboard";
    case "lessons":
      return "lessons";
    case "live":
      return "live";
    case "bac-tools":
      return "bac_tools";
    case "games":
      return "games";
    default:
      return "other";
  }
}

/** Whether a popup chosen for these pages shows on this path. */
export function popupShowsOn(pages: string[], pathname: string) {
  const page = pageOfPath(pathname);
  if (!page) return false;
  return pages.includes("all") || (page !== "other" && pages.includes(page));
}

/** A link the teacher typed: a full https link, or a page of the site starting with "/". Null when invalid. */
export function cleanPopupLink(v: string): string | null {
  const s = v.trim();
  if (!s) return "";
  if (/^\/[^\s]*$/.test(s) && !s.startsWith("//")) return s;
  const withScheme = /^[a-z]+:\/\//i.test(s) ? s : `https://${s}`;
  return /^https:\/\/[^\s]+$/.test(withScheme) ? withScheme : null;
}

const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The video link to save, from what the teacher pasted: a Bunny video id or link
 * (turned into Bunny's player link), a YouTube / Vimeo link, or an .mp4 file link.
 * "" when empty, null when it isn't a video the popup can play.
 */
export function cleanPopupVideo(input: string, bunnyLibraryId: string): string | null {
  const s = input.trim();
  if (!s) return "";
  const guid = s.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0];
  if (guid && (GUID_RE.test(s) || /mediadelivery\.net|bunny/i.test(s))) {
    const lib = s.match(/mediadelivery\.net\/(?:embed|play)\/(\d+)\//)?.[1] ?? bunnyLibraryId;
    return /^\d+$/.test(lib) ? `https://player.mediadelivery.net/embed/${lib}/${guid.toLowerCase()}` : null;
  }
  const link = cleanPopupLink(s);
  if (!link || !link.startsWith("https://")) return null;
  return popupVideo(link) ? link : null;
}

/** How the popup plays a saved video link: in a player frame, or as a plain video file. */
export function popupVideo(url: string): { kind: "frame" | "file"; src: string } | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:") return null;
  const host = u.hostname.replace(/^(www|m)\./, "");
  if (host === "youtube.com" || host === "youtu.be" || host === "youtube-nocookie.com") {
    let id: string | null = host === "youtu.be" ? u.pathname.split("/")[1] ?? null : u.searchParams.get("v");
    if (!id) id = u.pathname.match(/^\/(?:live|embed|shorts)\/([^/?#]+)/)?.[1] ?? null;
    if (!id || !/^[A-Za-z0-9_-]{6,20}$/.test(id)) return null;
    return { kind: "frame", src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1` };
  }
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = u.pathname.match(/(\d{5,12})/)?.[1];
    return id ? { kind: "frame", src: `https://player.vimeo.com/video/${id}?playsinline=1` } : null;
  }
  if (host === "player.mediadelivery.net" || host === "iframe.mediadelivery.net") {
    const m = u.pathname.match(/^\/(?:embed|play)\/(\d+)\/([0-9a-f-]{36})/i);
    return m ? { kind: "frame", src: `https://player.mediadelivery.net/embed/${m[1]}/${m[2]}?autoplay=false&preload=true&responsive=true` } : null;
  }
  if (/\.(mp4|webm|m4v)$/i.test(u.pathname)) return { kind: "file", src: url };
  return null;
}
