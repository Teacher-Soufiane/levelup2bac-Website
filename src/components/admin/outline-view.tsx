"use client";

import { useTransition } from "react";
import { setOutlineView } from "@/app/[locale]/admin/actions";

/** List / Grid switch for the course outline; the choice is kept in a cookie. */
export function OutlineViewToggle({ view, labels }: { view: "list" | "grid"; labels: { list: string; grid: string } }) {
  const [pending, start] = useTransition();
  const pick = (v: "list" | "grid") => {
    if (v === view) return;
    start(() => setOutlineView(v));
  };
  const btn = (v: "list" | "grid", label: string, icon: React.ReactNode) => (
    <button
      type="button"
      onClick={() => pick(v)}
      aria-pressed={view === v}
      className={`outline-view-${v} flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition ${
        view === v ? "bg-navy-800 text-white" : "text-muted hover:text-navy-800"
      }`}
    >
      {icon}
      {label}
    </button>
  );
  return (
    <div className={`outline-view-toggle flex items-center gap-1 rounded-full border border-line bg-white p-1 ${pending ? "opacity-60" : ""}`}>
      {btn(
        "list",
        labels.list,
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01" />
        </svg>,
      )}
      {btn(
        "grid",
        labels.grid,
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
          <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
        </svg>,
      )}
    </div>
  );
}
