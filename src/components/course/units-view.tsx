"use client";

import { useEffect, useState } from "react";

type View = "grid" | "list";

/**
 * Lets the student switch the units between picture cards and a list of icons.
 * Starts on the teacher's choice; the student's own choice is remembered per
 * course on this device.
 */
export function UnitsView({
  initial,
  storageKey,
  grid,
  list,
  labels,
  extra,
}: {
  initial: View;
  storageKey: string;
  grid: React.ReactNode;
  list: React.ReactNode;
  labels: { viewAs: string; grid: string; list: string };
  /** Shown on the same row as the switch (the unit badges). */
  extra?: React.ReactNode;
}) {
  const [view, setView] = useState<View>(initial);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the saved preference once after mount
      if (saved === "grid" || saved === "list") setView(saved);
    } catch {}
  }, [storageKey]);

  function choose(v: View) {
    setView(v);
    try {
      localStorage.setItem(storageKey, v);
    } catch {}
  }

  const btn = (v: View, label: string, d: string) => (
    <button
      type="button"
      data-view={v}
      aria-pressed={view === v}
      title={label}
      onClick={() => choose(v)}
      className={`view-option flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition ${view === v ? "bg-navy-800 text-white shadow-sm" : "text-navy-800 hover:bg-paper"}`}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
        <path d={d} />
      </svg>
      <span className="max-sm:sr-only">{label}</span>
    </button>
  );

  return (
    <div className="units-view" data-view={view}>
      <div className={`mb-6 flex items-center gap-4 ${extra ? "justify-between" : "justify-end"}`}>
        {extra}
        <div role="group" aria-label={labels.viewAs} className="flex shrink-0 gap-1 rounded-full bg-white p-1 shadow-card ring-1 ring-line">
          {btn("grid", labels.grid, "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z")}
          {btn("list", labels.list, "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01")}
        </div>
      </div>
      {view === "grid" ? grid : list}
    </div>
  );
}
