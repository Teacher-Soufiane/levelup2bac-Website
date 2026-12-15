// Talk Town · the student's character: a boy or a girl, chosen before the town map.
// Same frame as the old stickman (viewBox 0 0 60 100, hips at 30,52, shoulders at
// 30,30), so the walking animation (tt-leg-a/b, tt-arm-a/b in game-zone.css) still works.

export type Avatar = "boy" | "girl";

const SKIN = "#e7b48b";
const INK = "#2a1a12";
const LOOK: Record<Avatar, { top: string; trim: string; legs: string; shoes: string; hair: string }> = {
  boy: { top: "#2f6bff", trim: "#1d4fd0", legs: "#5b8bd0", shoes: "#f4f7fb", hair: "#2a1a12" },
  girl: { top: "#ef4d8a", trim: "#c93a72", legs: "#8a7fd6", shoes: "#f4f7fb", hair: "#3b2416" },
};

export function StudentAvatar({ kind, className = "h-28 w-16", walking = false, title }: { kind: Avatar; className?: string; walking?: boolean; title?: string }) {
  const c = LOOK[kind];
  const girl = kind === "girl";
  return (
    <svg viewBox="0 0 60 100" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* Long hair behind the head */}
      {girl && <path d="M19 15c0-8 5-12 11-12s11 4 11 12v17c-3 2-6 2-8 0h-6c-2 2-5 2-8 0z" fill={c.hair} />}

      {/* Legs (with shoes): they swing when walking */}
      <g className={walking ? "tt-leg-a" : ""}>
        <path d="M27 52l-5 24" stroke={c.legs} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="20" cy="79" rx="5.5" ry="3" fill={c.shoes} stroke={INK} strokeOpacity="0.35" />
      </g>
      <g className={walking ? "tt-leg-b" : ""}>
        <path d="M33 52l5 24" stroke={c.legs} strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="40" cy="79" rx="5.5" ry="3" fill={c.shoes} stroke={INK} strokeOpacity="0.35" />
      </g>

      {/* Back arm */}
      <g className={walking ? "tt-arm-a" : ""}>
        <path d="M22 32l-7 15" stroke={c.trim} strokeWidth="6" strokeLinecap="round" />
        <circle cx="14" cy="49" r="3.2" fill={SKIN} />
      </g>

      {/* Hoodie (a little longer for the girl) */}
      <path d={girl ? "M20 30q10-5 20 0l3 28q-13 4-26 0z" : "M20 30q10-5 20 0l2 25q-12 3-24 0z"} fill={c.top} />
      <path d="M26 28q4 4 8 0" stroke={c.trim} strokeWidth="2" fill="none" strokeLinecap="round" />
      {/* Backpack strap */}
      <path d="M23 30l3 22" stroke="#ffd84d" strokeWidth="2.2" strokeLinecap="round" />

      {/* Front arm */}
      <g className={walking ? "tt-arm-b" : ""}>
        <path d="M38 32l7 15" stroke={c.top} strokeWidth="6" strokeLinecap="round" />
        <circle cx="46" cy="49" r="3.2" fill={SKIN} />
      </g>

      {/* Head */}
      <rect x="27" y="22" width="6" height="6" rx="2" fill={SKIN} />
      <circle cx="30" cy="15" r="10" fill={SKIN} />
      {girl ? (
        <>
          {/* Fringe and a bow */}
          <path d="M20 15c0-7 4-11 10-11s10 4 10 11c-3-4-7-6-10-6-2 3-6 5-10 6z" fill={c.hair} />
          <path d="M37 7l-5-4v7zM37 7l5-4v7z" fill="#ffd84d" />
          <circle cx="37" cy="7" r="1.6" fill="#f1b800" />
        </>
      ) : (
        /* Short hair */
        <path d="M20 14c-1-7 4-11 10-11 7 0 11 4 10 11-2-3-5-5-9-5-3 2-7 3-11 5zM27 4c1-3 5-4 7-2-3 0-5 1-7 2z" fill={c.hair} />
      )}
      {/* Face */}
      <circle cx="26.5" cy="16" r="1.4" fill={INK} />
      <circle cx="33.5" cy="16" r="1.4" fill={INK} />
      <path d="M26.5 20.5q3.5 3 7 0" stroke={INK} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="24.5" cy="19" r="1.6" fill="#ef4d5a" opacity="0.25" />
      <circle cx="35.5" cy="19" r="1.6" fill="#ef4d5a" opacity="0.25" />
    </svg>
  );
}

const PREF = "gz-talk-avatar";
const listeners = new Set<() => void>();

/** The character saved on this device, or null when the student has not chosen yet. */
export function readAvatar(): Avatar | null {
  try {
    const v = localStorage.getItem(PREF);
    return v === "boy" || v === "girl" ? v : null;
  } catch {
    return null;
  }
}

export function saveAvatar(kind: Avatar) {
  try {
    localStorage.setItem(PREF, kind);
  } catch {
    /* private mode: the choice lasts until the page is left */
  }
  listeners.forEach((l) => l());
}

export function subscribeAvatar(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
