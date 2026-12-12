"use client";

import { useEffect, useRef, useState } from "react";

/** Teacher's choice: from normal speed (1×) up to 2×, no slower option. */
export const SPEEDS = [1, 1.25, 1.5, 1.75, 2];

type Props = {
  /** Show the double-tap zones (off until the video has started). */
  tapZones: boolean;
  onSkip: (seconds: number) => void;
  onTogglePlay: () => void;
  rate: number;
  onRate: (rate: number) => void;
  labels: { back10: string; forward10: string; speed: string; normalSpeed: string };
};

const btn =
  "flex h-9 items-center justify-center gap-1 rounded-lg bg-black/45 px-2 text-white/90 transition hover:bg-black/70 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

/** Two taps closer than this count as a double tap. */
const DOUBLE_TAP_MS = 300;
/** After a double tap, each extra tap on the same side within this adds 10 s more. */
const KEEP_TAPPING_MS = 700;

type Side = "left" | "right";

function Arrows({ side }: { side: Side }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`h-6 w-6 ${side === "left" ? "rotate-180" : ""}`} aria-hidden>
      <path d="M3 5.5v13l8.5-6.5zM12 5.5v13l8.5-6.5z" />
    </svg>
  );
}

/**
 * Double tap on the left of the video = back 10 s, on the right = forward 10 s
 * (like YouTube; the sides follow the video's timeline, not the page language).
 * The two side zones lie over the player, so a single tap there is passed on
 * as play/pause. The middle and the bottom bar stay the player's own, so its
 * big play button, timeline and full-screen button work as before.
 */
function DoubleTapZones({ onSkip, onTogglePlay, labels }: Pick<Props, "onSkip" | "onTogglePlay" | "labels">) {
  const last = useRef<{ side: Side; at: number; streak: boolean } | null>(null);
  const single = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [flash, setFlash] = useState<{ side: Side; total: number; key: number } | null>(null);
  const hide = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (single.current) clearTimeout(single.current);
      if (hide.current) clearTimeout(hide.current);
    },
    [],
  );

  function show(side: Side) {
    setFlash((f) => ({ side, total: f && f.side === side ? f.total + 10 : 10, key: (f?.key ?? 0) + 1 }));
    if (hide.current) clearTimeout(hide.current);
    hide.current = setTimeout(() => setFlash(null), 750);
  }

  function tap(side: Side, now: number) {
    const prev = last.current;
    const sameSide = prev && prev.side === side;
    const isDouble = sameSide && now - prev.at < (prev.streak ? KEEP_TAPPING_MS : DOUBLE_TAP_MS);

    if (isDouble) {
      if (single.current) clearTimeout(single.current);
      single.current = null;
      last.current = { side, at: now, streak: true };
      onSkip(side === "left" ? -10 : 10);
      show(side);
      return;
    }

    // Maybe the first of two taps: wait a moment before treating it as play/pause.
    last.current = { side, at: now, streak: false };
    if (single.current) clearTimeout(single.current);
    single.current = setTimeout(() => {
      single.current = null;
      onTogglePlay();
    }, DOUBLE_TAP_MS);
  }

  const zone = "video-tap-zone absolute bottom-14 top-12 z-[15] w-[35%] cursor-pointer select-none [touch-action:manipulation] [-webkit-tap-highlight-color:transparent]";

  return (
    <>
      {(["left", "right"] as const).map((side) => (
        <div
          key={side}
          aria-hidden
          data-side={side}
          className={`${zone} ${side === "left" ? "left-0" : "right-0"}`}
          onPointerUp={(e) => {
            if (e.button !== 0) return;
            tap(side, e.timeStamp);
          }}
          onDoubleClick={(e) => e.preventDefault()}
        />
      ))}
      {flash && (
        <div
          key={flash.key}
          aria-live="polite"
          dir="ltr"
          className={`video-skip-flash pointer-events-none absolute inset-y-0 z-[16] flex w-[35%] items-center justify-center ${
            flash.side === "left" ? "left-0 rounded-r-[50%]" : "right-0 rounded-l-[50%]"
          } animate-[skipflash_750ms_ease-out_forwards] bg-white/15`}
        >
          <div className="flex flex-col items-center gap-0.5 rounded-full bg-black/45 px-3 py-2 text-white">
            <Arrows side={flash.side} />
            <span className="text-xs font-bold tabular-nums">
              {flash.side === "left" ? "−" : "+"}
              {flash.total}s
            </span>
            <span className="sr-only">{flash.side === "left" ? labels.back10 : labels.forward10}</span>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Double-tap skipping and the speed menu, drawn over the lesson video inside
 * the protected frame, so they keep working in full screen.
 */
export function VideoControls({ tapZones, onSkip, onTogglePlay, rate, onRate, labels }: Props) {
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
    <>
    {tapZones && <DoubleTapZones onSkip={onSkip} onTogglePlay={onTogglePlay} labels={labels} />}
    {/* Placed by the page's direction (opposite the full-screen button). */}
    <div className="video-controls absolute start-2 top-2 z-20">
      <div className="flex items-start gap-1.5 opacity-85 transition hover:opacity-100">
      <div ref={menuRef} className="relative">
        <button
          type="button"
          dir="ltr"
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
          <div role="menu" aria-label={labels.speed} className="video-speed-menu absolute start-0 top-10 flex flex-col overflow-hidden rounded-lg bg-navy-950/90 py-1 shadow-lg backdrop-blur-sm">
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                role="menuitemradio"
                dir="ltr"
                aria-checked={s === rate}
                onClick={() => {
                  onRate(s);
                  setOpen(false);
                }}
                className={`whitespace-nowrap px-4 py-1.5 text-start text-sm font-semibold tabular-nums transition hover:bg-white/15 ${s === rate ? "text-gold-400" : "text-white"}`}
              >
                {s}×
                {s === 1 && <span className="ms-1.5 font-normal opacity-80">{labels.normalSpeed}</span>}
              </button>
            ))}
          </div>
        )}
      </div>
      </div>
    </div>
    </>
  );
}
