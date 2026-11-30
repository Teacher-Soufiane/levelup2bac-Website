import { ACTIVITY_ICON, CATEGORY_STYLE, categoryOf, type ActivityKind } from "@/lib/activities";

/** Line icon for an activity type; `tile` puts it on a coloured rounded square. */
export function ActivityIcon({ kind, tile = false, className = "" }: { kind: ActivityKind; tile?: boolean; className?: string }) {
  const svg = (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={tile ? "h-6 w-6" : className || "h-5 w-5"} aria-hidden>
      <path d={ACTIVITY_ICON[kind]} />
    </svg>
  );
  if (!tile) return svg;
  return <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${CATEGORY_STYLE[categoryOf(kind)]} ${className}`}>{svg}</span>;
}
