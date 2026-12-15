// Talk Town · the student's character: a boy or a girl, chosen before the town map.
// Pictures in public/game-zone/students/: <kind>.webp (full body, transparent
// background) and <kind>-face.webp (round face for small places).

import Image from "next/image";

export type Avatar = "boy" | "girl";

const SIZE = { boy: [244, 640], girl: [240, 640] } as const;

/** The student's picture: full body (walking on the street) or, with `face`, a round face. */
export function StudentAvatar({
  kind,
  className = "h-28 w-auto",
  walking = false,
  face = false,
  title,
}: {
  kind: Avatar;
  className?: string;
  walking?: boolean;
  face?: boolean;
  title?: string;
}) {
  if (face) {
    return (
      <Image
        src={`/game-zone/students/${kind}-face.webp`}
        alt={title ?? ""}
        aria-hidden={title ? undefined : true}
        width={64}
        height={64}
        unoptimized
        className={`rounded-full object-cover ring-2 ring-white/30 ${className}`}
      />
    );
  }
  const [w, h] = SIZE[kind];
  return (
    <Image
      src={`/game-zone/students/${kind}.webp`}
      alt={title ?? ""}
      aria-hidden={title ? undefined : true}
      width={w}
      height={h}
      unoptimized
      priority={walking}
      className={`object-contain ${walking ? "tt-step" : ""} ${className}`}
    />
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
