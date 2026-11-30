import { ACTIVITY_ICON, CATEGORY_STYLE, TOPIC_ICON, TOPIC_STYLE, categoryOf, type ActivityKind, type Topic } from "@/lib/activities";

export function Glyph({ d, className }: { d: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}

/** Line icon for an activity type; `tile` puts it on a coloured rounded square. */
export function ActivityIcon({ kind, tile = false, className = "" }: { kind: ActivityKind; tile?: boolean; className?: string }) {
  if (!tile) return <Glyph d={ACTIVITY_ICON[kind]} className={className || "h-5 w-5"} />;
  return (
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${CATEGORY_STYLE[categoryOf(kind)]} ${className}`}>
      <Glyph d={ACTIVITY_ICON[kind]} className="h-6 w-6" />
    </span>
  );
}

/**
 * Outline icon: a tile in the topic's colour with the topic's picture (headphones
 * for listening, a book for reading…) and a small badge for the activity type
 * (video, quiz, PDF…). Without a topic, the type's own icon is shown.
 */
export function OutlineIcon({ kind, topic, size = "md", done = false }: { kind: ActivityKind; topic: Exclude<Topic, "general"> | null; size?: "sm" | "md" | "lg"; done?: boolean }) {
  const box = size === "lg" ? "h-12 w-12 rounded-2xl" : size === "sm" ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl";
  const glyph = size === "lg" ? "h-7 w-7" : size === "sm" ? "h-[18px] w-[18px]" : "h-6 w-6";
  if (!topic) {
    return (
      <span className={`relative flex shrink-0 items-center justify-center ring-1 ${box} bg-paper-deep text-navy-800 ring-line`} data-topic="none">
        <Glyph d={ACTIVITY_ICON[kind]} className={glyph} />
        {done && <DoneDot />}
      </span>
    );
  }
  const style = TOPIC_STYLE[topic];
  return (
    <span className={`relative flex shrink-0 items-center justify-center ring-1 ${box} ${style.tile} ${style.icon}`} data-topic={topic}>
      <Glyph d={TOPIC_ICON[topic]} className={glyph} />
      <span className={`absolute -bottom-1 -end-1 flex ${size === "sm" ? "h-3.5 w-3.5 [&>svg]:h-2.5 [&>svg]:w-2.5" : "h-[18px] w-[18px]"} items-center justify-center rounded-full text-white ring-2 ring-white ${style.solid}`}>
        <Glyph d={ACTIVITY_ICON[kind]} className="h-3 w-3" />
      </span>
      {done && <DoneDot />}
    </span>
  );
}

function DoneDot() {
  return (
    <span className="absolute -end-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-teal-600 text-white ring-2 ring-white">
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3" aria-hidden>
        <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
      </svg>
    </span>
  );
}

/** A small padlock (locked activities, prerequisites). */
export function LockGlyph({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden>
      <path d="M10 2a4 4 0 0 0-4 4v2H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-1V6a4 4 0 0 0-4-4Zm2 6H8V6a2 2 0 1 1 4 0v2Z" />
    </svg>
  );
}
