/**
 * Course settings the teacher chooses on the course's Settings page: who can
 * see and open the course, how the course player looks, and in which order
 * students may take the activities. Client-safe.
 */

export const ACCESS_STATES = ["draft", "public", "private", "coming_soon", "closed"] as const;
export type CourseAccess = (typeof ACCESS_STATES)[number];

export const NAVIGATION_MODES = ["free", "sequential", "prerequisites"] as const;
export type Navigation = (typeof NAVIGATION_MODES)[number];

export const NAV_BAR_POSITIONS = ["top", "bottom", "none"] as const;
export const BACK_TARGETS = ["course", "dashboard", "none"] as const;

export type PlayerOptions = {
  /** Show the course path (units and activities) beside the activity. */
  outline: boolean;
  showTitle: boolean;
  showProgress: boolean;
  /** Open every unit of the path, not only the current one. */
  expandAll: boolean;
  numberUnits: boolean;
  /** Long titles wrap onto more lines instead of being cut with "…". */
  wrapTitles: boolean;
  /** When a video ends, go to the next activity. */
  autoNext: boolean;
  navBar: (typeof NAV_BAR_POSITIONS)[number];
  back: (typeof BACK_TARGETS)[number];
};

export const DEFAULT_PLAYER: PlayerOptions = {
  outline: true,
  showTitle: true,
  showProgress: true,
  expandAll: false,
  numberUnits: true,
  wrapTitles: true,
  autoNext: false,
  navBar: "top",
  back: "course",
};

const BOOL_KEYS = ["outline", "showTitle", "showProgress", "expandAll", "numberUnits", "wrapTitles", "autoNext"] as const;

export function isAccess(v: unknown): v is CourseAccess {
  return typeof v === "string" && (ACCESS_STATES as readonly string[]).includes(v);
}
export function isNavigation(v: unknown): v is Navigation {
  return typeof v === "string" && (NAVIGATION_MODES as readonly string[]).includes(v);
}

/** Player options from the database (or a form), with defaults for anything missing. */
export function parsePlayer(raw: unknown): PlayerOptions {
  const r = raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {};
  const out = { ...DEFAULT_PLAYER };
  for (const k of BOOL_KEYS) if (typeof r[k] === "boolean") out[k] = r[k] as boolean;
  if ((NAV_BAR_POSITIONS as readonly unknown[]).includes(r.navBar)) out.navBar = r.navBar as PlayerOptions["navBar"];
  if ((BACK_TARGETS as readonly unknown[]).includes(r.back)) out.back = r.back as PlayerOptions["back"];
  return out;
}

/** The course's access, read from a row that may predate the access column. */
export function accessOf(s: { access?: unknown; is_published: boolean }): CourseAccess {
  return isAccess(s.access) ? s.access : s.is_published ? "public" : "draft";
}

/** Shown in the students' course list (private courses are reached by their link only). */
export function isListed(access: CourseAccess) {
  return access === "public" || access === "coming_soon" || access === "closed";
}

type Step = { id: string; title: string; is_prerequisite?: boolean };

/**
 * Activities a student can't open yet, each with the activity to finish first.
 * Sequential: every earlier activity must be completed. Prerequisites: every
 * earlier activity marked as a prerequisite must be completed.
 */
export function lockedActivities(ordered: Step[], navigation: Navigation, isCompleted: (id: string) => boolean) {
  const locked = new Map<string, { id: string; title: string }>();
  if (navigation === "free") return locked;
  let blocker: Step | null = null;
  for (const l of ordered) {
    if (blocker) locked.set(l.id, { id: blocker.id, title: blocker.title });
    if (!blocker && !isCompleted(l.id) && (navigation === "sequential" || l.is_prerequisite)) blocker = l;
  }
  return locked;
}
