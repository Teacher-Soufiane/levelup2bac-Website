"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/** Reusable Game Zone pieces: icons, key ribbon, timer, confetti, XP pop-ups. */

export function KeyIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none">
      <circle cx="7.5" cy="12" r="4.2" stroke="currentColor" strokeWidth="2.2" />
      <path d="M11.5 12h9M17 12v3.2M20 12v2.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function LockIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function KeyRibbon({ keys, highlight, total = 5 }: { keys: number; highlight?: number | null; total?: number }) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2" role="img" aria-label={`${keys} of ${total} golden keys`}>
      {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
        <span key={n} className={`gz-key-slot ${highlight === n ? "gz-key-fly" : ""}`} data-on={n <= keys ? "1" : "0"}>
          {n <= keys ? <KeyIcon className="h-5 w-5 text-[#5a3c00]" /> : <LockIcon className="h-4 w-4 text-white/40" />}
        </span>
      ))}
    </div>
  );
}

/** Treasure chest; `open` lifts the lid and lets the gold shine. */
export function Chest({ open = false, className = "h-40 w-40" }: { open?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 200 170" className={className} aria-hidden>
      <defs>
        <linearGradient id="gz-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a4b1f" />
          <stop offset="1" stopColor="#5b2e10" />
        </linearGradient>
        <linearGradient id="gz-band" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe48a" />
          <stop offset="1" stopColor="#c7901d" />
        </linearGradient>
        <radialGradient id="gz-shine">
          <stop offset="0" stopColor="#fff7c4" stopOpacity="1" />
          <stop offset="1" stopColor="#f1c956" stopOpacity="0" />
        </radialGradient>
      </defs>
      {open && <ellipse className="gz-glow" cx="100" cy="78" rx="95" ry="60" fill="url(#gz-shine)" />}
      {open && (
        <g>
          {[60, 80, 100, 120, 140].map((x, i) => (
            <circle key={x} cx={x} cy={82 - (i % 2) * 8} r="11" fill="#f5c842" stroke="#b07d12" strokeWidth="2" />
          ))}
        </g>
      )}
      <rect x="25" y="82" width="150" height="76" rx="10" fill="url(#gz-wood)" stroke="#3b1c08" strokeWidth="3" />
      <rect x="25" y="100" width="150" height="10" fill="url(#gz-band)" />
      <rect x="40" y="82" width="12" height="76" fill="url(#gz-band)" />
      <rect x="148" y="82" width="12" height="76" fill="url(#gz-band)" />
      <g className={open ? "gz-lid-open" : ""}>
        <path d="M25 84 Q25 30 100 30 Q175 30 175 84 Z" fill="url(#gz-wood)" stroke="#3b1c08" strokeWidth="3" />
        <path d="M40 84 Q40 40 46 38 L52 38 Q48 44 52 84 Z" fill="url(#gz-band)" />
        <path d="M160 84 Q160 40 154 38 L148 38 Q152 44 148 84 Z" fill="url(#gz-band)" />
        <rect x="86" y="70" width="28" height="30" rx="5" fill="url(#gz-band)" stroke="#8c6110" strokeWidth="2" />
        <circle cx="100" cy="83" r="4" fill="#3b1c08" />
      </g>
    </svg>
  );
}

export function Confetti({ count = 70 }: { count?: number }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: `${(i * 137.5) % 100}%`,
        color: ["#f1c956", "#ffd84d", "#2f6bff", "#ffffff", "#2fbf71", "#ef4d5a"][i % 6],
        d: `${2 + ((i * 7) % 15) / 10}s`,
        delay: `${((i * 13) % 10) / 10}s`,
      })),
    [count],
  );
  return (
    <div className="gz-confetti" aria-hidden>
      {bits.map((b, i) => (
        <i key={i} style={{ left: b.left, background: b.color, ["--d" as string]: b.d, ["--delay" as string]: b.delay }} />
      ))}
    </div>
  );
}

/**
 * Countdown for a round. Runs while `running`; calls onExpire once at zero.
 * Restarts when `resetKey` changes.
 */
export function useCountdown(seconds: number, running: boolean, resetKey: string | number, onExpire: () => void) {
  const [clock, setClock] = useState({ key: resetKey, left: seconds });
  let left = clock.left;
  if (clock.key !== resetKey) {
    // A new round: restart the clock (React's "reset state on a new key" pattern).
    setClock({ key: resetKey, left: seconds });
    left = seconds;
  }
  const cb = useRef(onExpire);
  const firedFor = useRef<string | number | null>(null);
  useEffect(() => {
    cb.current = onExpire;
  });
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setClock((c) => ({ ...c, left: Math.max(0, c.left - 0.25) })), 250);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (running && left === 0 && firedFor.current !== resetKey) {
      firedFor.current = resetKey;
      cb.current();
    }
  }, [running, left, resetKey]);
  return left;
}

export function TimerBar({ left, total }: { left: number; total: number }) {
  const pct = total ? (left / total) * 100 : 0;
  const color = pct > 50 ? "bg-[#2fbf71]" : pct > 25 ? "bg-[#f1c956]" : "bg-[#ef4d5a]";
  return (
    <div className="flex items-center gap-2" aria-label={`${Math.ceil(left)} seconds left`} role="timer">
      <svg viewBox="0 0 24 24" className="h-5 w-5 text-white/70" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="12" cy="13" r="8" />
        <path d="M12 9v4l2.5 2M9 2h6" />
      </svg>
      <div className="h-2.5 w-24 overflow-hidden rounded-full bg-white/10 sm:w-36">
        <div className={`h-full rounded-full transition-[width] duration-200 ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 text-end text-sm font-bold tabular-nums">{Math.ceil(left)}s</span>
    </div>
  );
}

export function XpPop({ text, tone = "gold" }: { text: string; tone?: "gold" | "blue" | "red" }) {
  const color = tone === "gold" ? "text-[#ffd84d]" : tone === "blue" ? "text-[#8fb2ff]" : "text-[#ff8a94]";
  return <span className={`gz-xp-pop pointer-events-none absolute -top-2 end-0 text-lg font-black ${color}`}>{text}</span>;
}

/** Renders "____" in a question as a visible blank. */
export function WithBlanks({ text }: { text: string }) {
  const parts = text.split(/(_{3,})/);
  return (
    <>
      {parts.map((p, i) =>
        /^_{3,}$/.test(p) ? (
          <span key={i} className="mx-1 inline-block w-16 translate-y-1 border-b-[3px] border-[#f1c956]" aria-label="blank" />
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
