"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { LEVELS, LEVEL_LABEL, QTYPES, QTYPE_INFO, STATUS_INFO, STATUSES } from "@/lib/game-zone/admin";
import { Spinner, input } from "./ui";

/** Search and filters of the Question Bank. They live in the address, so a filtered list can be bookmarked or shared. */
export function BankFilters({
  units,
  areas,
  games,
}: {
  units: { unit: number; title: string }[];
  areas: { id: string; title: string }[];
  games: { id: string; title: string }[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");

  const apply = (changes: Record<string, string>) => {
    const u = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(changes)) {
      if (v) u.set(k, v);
      else u.delete(k);
    }
    u.delete("page");
    if (changes.game === "") u.delete("stage");
    start(() => router.replace(`${pathname}${u.toString() ? `?${u}` : ""}`, { scroll: false }));
  };

  // Search a moment after typing stops.
  useEffect(() => {
    if ((sp.get("q") ?? "") === q) return;
    const t = setTimeout(() => apply({ q }), 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const sel = (name: string, label: string, options: { v: string; l: string }[], allLabel = "All") => (
    <label className="grid gap-1 text-xs font-semibold text-muted">
      {label}
      <select className={`${input} py-2`} value={sp.get(name) ?? ""} onChange={(e) => apply({ [name]: e.target.value })}>
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o.v} value={o.v}>
            {o.l}
          </option>
        ))}
      </select>
    </label>
  );

  const any = [...sp.keys()].some((k) => k !== "page" && k !== "sort");

  return (
    <div className="mb-4 grid gap-3 rounded-2xl border border-navy-100 bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <span aria-hidden className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted">
            ⌕
          </span>
          <input
            type="search"
            className={`${input} ps-8`}
            placeholder="Search questions, clues, explanations or IDs…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search questions"
          />
        </div>
        {pending && <Spinner className="text-[#2f5bea]" />}
        <label className="flex items-center gap-2 text-sm text-muted">
          Sort
          <select className={`${input} w-auto py-2`} value={sp.get("sort") ?? ""} onChange={(e) => apply({ sort: e.target.value })}>
            <option value="">Recently changed</option>
            <option value="unit">Unit and type</option>
          </select>
        </label>
        {any && (
          <button
            type="button"
            className="text-sm font-semibold text-[#2449c4] hover:underline"
            onClick={() => {
              setQ("");
              start(() => router.replace(pathname, { scroll: false }));
            }}
          >
            Clear filters
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {sel("unit", "Unit", units.map((u) => ({ v: String(u.unit), l: `${u.unit}. ${u.title}` })))}
        {sel("game", "Game", games.map((g) => ({ v: g.id, l: g.title })))}
        {sel("stage", "Stage", [1, 2, 3, 4, 5].map((n) => ({ v: String(n), l: `Stage ${n}` })))}
        {sel("area", "Skill", areas.map((a) => ({ v: a.id, l: a.title })))}
        {sel("type", "Type", QTYPES.map((t) => ({ v: t, l: QTYPE_INFO[t].label })))}
        {sel("difficulty", "Difficulty", LEVELS.map((l) => ({ v: l, l: LEVEL_LABEL[l] })))}
        {sel("status", "Status", [...STATUSES.map((s) => ({ v: s, l: STATUS_INFO[s].label })), { v: "all", l: "All, with archived" }], "Draft + published")}
        {sel("missing", "Missing", [{ v: "explanation", l: "No explanation" }], "—")}
      </div>
    </div>
  );
}
