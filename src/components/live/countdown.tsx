"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Units = { d: string; h: string; m: string; s: string };

/**
 * Time left until `to`, ticking every second. When the moment comes (or
 * `refreshAt` passes) the page reloads its data, so the video or the link shows.
 */
export function Countdown({ to, refreshAt, units, compact = false }: { to: string; refreshAt?: string; units: Units; compact?: boolean }) {
  const router = useRouter();
  const target = new Date(to).getTime();
  const refreshTime = new Date(refreshAt ?? to).getTime();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    let refreshed = false;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (!refreshed && t >= refreshTime) {
        refreshed = true;
        router.refresh();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [refreshTime, router]);

  const left = Math.max(0, target - (now ?? target));
  const d = Math.floor(left / 86_400_000);
  const h = Math.floor((left % 86_400_000) / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  const parts: [number, string][] = d > 0 ? [[d, units.d], [h, units.h], [m, units.m]] : [[h, units.h], [m, units.m], [s, units.s]];

  if (compact) {
    return (
      <span className="live-countdown tabular-nums" suppressHydrationWarning>
        {now === null ? "…" : parts.slice(0, 2).map(([v, u]) => `${v} ${u}`).join(" · ")}
      </span>
    );
  }
  return (
    <div className="live-countdown flex justify-center gap-2 sm:gap-3" suppressHydrationWarning>
      {parts.map(([v, u], i) => (
        <div key={i} className="min-w-[4.5rem] rounded-2xl bg-white/10 px-3 py-2 text-center ring-1 ring-white/15">
          <div className="font-display text-3xl font-bold tabular-nums sm:text-4xl">{now === null ? "–" : String(v).padStart(2, "0")}</div>
          <div className="text-xs text-white/70">{u}</div>
        </div>
      ))}
    </div>
  );
}
