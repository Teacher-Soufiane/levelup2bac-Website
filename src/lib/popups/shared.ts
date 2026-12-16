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
