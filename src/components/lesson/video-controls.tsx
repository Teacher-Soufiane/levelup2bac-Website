"use client";

import { useEffect, useRef, useState } from "react";

export const SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];

type Props = {
  onSkip: (seconds: number) => void;
  rate: number;
  onRate: (rate: number) => void;
  labels: { back10: string; forward10: string; speed: string };
};

const btn =
  "flex h-9 items-center justify-center gap-1 rounded-lg bg-black/45 px-2 text-white/90 transition hover:bg-black/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

function SkipIcon({ forward }: { forward?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
      {forward ? (
        <>
          <path d="M20 12a8 8 0 1 1-2.34-5.66" />
          <path d="M20 4v4.5h-4.5" />
        </>
      ) : (
        <>
          <path d="M4 12a8 8 0 1 0 2.34-5.66" />
          <path d="M4 4v4.5h4.5" />
        </>
      )}
    </svg>
  );
}

/**
 * Back 10 s, forward 10 s and speed, drawn over the lesson video inside the
 * protected frame, so they keep working in full screen. Always left-to-right,
 * like the video's timeline.
 */
export function VideoControls({ onSkip, rate, onRate, labels }: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    // Placed by the page's direction (opposite the full-screen button), laid out left-to-right.
    <div className="video-controls absolute start-2 top-2 z-20">
      <div dir="ltr" className="flex items-start gap-1.5 opacity-85 transition hover:opacity-100">
      <button type="button" onClick={() => onSkip(-10)} aria-label={labels.back10} title={labels.back10} className={`video-back10 ${btn}`}>
        <SkipIcon />
        <span className="text-xs font-bold tabular-nums">10</span>
      </button>
      <button type="button" onClick={() => onSkip(10)} aria-label={labels.forward10} title={labels.forward10} className={`video-forward10 ${btn}`}>
        <span className="text-xs font-bold tabular-nums">10</span>
        <SkipIcon forward />
      </button>
      <div ref={menuRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={labels.speed}
          aria-haspopup="menu"
          aria-expanded={open}
          title={labels.speed}
          className={`video-speed min-w-[3rem] text-sm font-bold tabular-nums ${btn} ${rate !== 1 ? "bg-crimson-600/85 hover:bg-crimson-600" : ""}`}
        >
          {rate}×
        </button>
        {open && (
          <div role="menu" aria-label={labels.speed} className="video-speed-menu absolute right-0 top-10 flex flex-col overflow-hidden rounded-lg bg-navy-950/90 py-1 shadow-lg backdrop-blur-sm">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                role="menuitemradio"
                aria-checked={s === rate}
                onClick={() => {
                  onRate(s);
                  setOpen(false);
                }}
                className={`px-4 py-1.5 text-start text-sm font-semibold tabular-nums transition hover:bg-white/15 ${s === rate ? "text-gold-400" : "text-white"}`}
              >
                {s}×
              </button>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
