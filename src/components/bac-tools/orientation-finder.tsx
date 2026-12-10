"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import { bacToolsStrings } from "@/lib/bac-tools/strings";
import {
  categoryIds,
  applyLinks,
  categoryNames,
  postBacOptions,
  trackIds,
  trackNames,
  weightedScore,
  type CategoryId,
  type PostBacOption,
  type TrackId,
} from "@/lib/bac-tools/orientation-data";

type Status = "reach" | "close" | "far" | "file" | "open" | "unknown";
const groupOrder: Status[] = ["reach", "close", "file", "open", "far", "unknown"];
const STORE = "lu_orientation";

const pill: Record<Status, string> = {
  reach: "bg-teal-50 text-teal-800 ring-teal-700/20",
  close: "bg-gold-100 text-amber-700 ring-amber-700/20",
  far: "bg-crimson-50 text-crimson-700 ring-crimson-600/20",
  file: "bg-navy-50 text-navy-800 ring-navy-800/15",
  open: "bg-teal-50 text-teal-800 ring-teal-700/20",
  unknown: "bg-navy-50 text-navy-800 ring-navy-800/15",
};

function parseGrade(raw: string): number | null {
  const v = raw.trim().replace(",", ".");
  if (!v) return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0 || n > 20) return null;
  return n;
}

const fmt = (n: number, locale: Locale) =>
  n.toLocaleString(locale === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type Row = { option: PostBacOption; status: Status; cutoff?: number; score: number | null };

function evaluate(option: PostBacOption, track: TrackId, national: number | null, regional: number | null): Row | null {
  const cutoff = option.cutoffs[track];
  const eligible = cutoff !== undefined || option.tracks?.includes(track);
  if (!eligible) return null;
  const score = weightedScore(national, regional, option.formula);
  if (option.kind === "open") return { option, status: "open", score };
  if (cutoff === undefined) return { option, status: "file", score };
  if (score == null) return { option, status: "unknown", cutoff, score };
  const status: Status = score >= cutoff ? "reach" : score >= cutoff - 1 ? "close" : "far";
  return { option, status, cutoff, score };
}

export function OrientationFinder({ locale }: { locale: Locale }) {
  const t = bacToolsStrings(locale);
  const [track, setTrack] = useState<TrackId | "">("");
  const [nationalRaw, setNationalRaw] = useState("");
  const [regionalRaw, setRegionalRaw] = useState("");
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [loaded, setLoaded] = useState(false);

  // Remember the last answers on this device (restored after hydration).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- one-time restore from localStorage */
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}");
      if (trackIds.includes(saved.track)) setTrack(saved.track);
      if (typeof saved.national === "string") setNationalRaw(saved.national);
      if (typeof saved.regional === "string") setRegionalRaw(saved.regional);
    } catch {}
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ track, national: nationalRaw, regional: regionalRaw }));
    } catch {}
  }, [loaded, track, nationalRaw, regionalRaw]);

  const national = parseGrade(nationalRaw);
  const regional = parseGrade(regionalRaw);
  const score = weightedScore(national, regional, "75/25");
  const nationalInvalid = nationalRaw.trim() !== "" && national == null;
  const regionalInvalid = regionalRaw.trim() !== "" && regional == null;

  const { groups, hidden, categoriesShown } = (() => {
    const groups = new Map<Status, Row[]>();
    let hidden = 0;
    const categoriesShown = new Set<CategoryId>();
    if (!track) return { groups, hidden, categoriesShown };
    for (const option of postBacOptions) {
      const row = evaluate(option, track, national, regional);
      if (!row) {
        hidden++;
        continue;
      }
      categoriesShown.add(option.category);
      if (category !== "all" && option.category !== category) continue;
      const list = groups.get(row.status) ?? [];
      list.push(row);
      groups.set(row.status, list);
    }
    for (const list of groups.values()) {
      list.sort((a, b) => (b.score ?? 0) - (b.cutoff ?? 0) - ((a.score ?? 0) - (a.cutoff ?? 0)));
    }
    return { groups, hidden, categoriesShown };
  })();

  const inputClass =
    "w-full rounded-xl border border-line bg-white px-4 py-3 text-lg font-semibold text-navy-900 shadow-sm outline-none transition focus:border-navy-700";

  return (
    <div className="space-y-8">
      {/* Inputs */}
      <section className="rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-7">
        <div className="grid gap-5 md:grid-cols-[1.3fr_1fr_1fr]">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-navy-900">{t.track}</span>
            <select
              value={track}
              onChange={(e) => setTrack(e.target.value as TrackId | "")}
              className={`${inputClass} appearance-none text-base`}
            >
              <option value="">{t.chooseTrack}</option>
              {trackIds.map((id) => (
                <option key={id} value={id}>
                  {trackNames[id][locale]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-navy-900">{t.national}</span>
            <input
              inputMode="decimal"
              placeholder="14,50"
              value={nationalRaw}
              onChange={(e) => setNationalRaw(e.target.value)}
              aria-invalid={nationalInvalid}
              className={`${inputClass} ${nationalInvalid ? "border-crimson-600" : ""}`}
              dir="ltr"
            />
            <span className="mt-1.5 block text-xs text-muted">{t.gradeHint}</span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-navy-900">
              {t.regional} <span className="font-normal text-muted">({t.optional})</span>
            </span>
            <input
              inputMode="decimal"
              placeholder="15,00"
              value={regionalRaw}
              onChange={(e) => setRegionalRaw(e.target.value)}
              aria-invalid={regionalInvalid}
              className={`${inputClass} ${regionalInvalid ? "border-crimson-600" : ""}`}
              dir="ltr"
            />
            <span className="mt-1.5 block text-xs text-muted">{t.regionalHint}</span>
          </label>
        </div>

        {score != null && (
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-navy-800 px-5 py-4 text-white">
            <span className="text-sm font-medium text-white/80">{t.yourScore}</span>
            <span className="font-display text-3xl font-semibold" dir="ltr">
              {fmt(score, locale)}
              <span className="text-lg text-white/60"> /20</span>
            </span>
            <span className="text-xs text-white/70">{regional == null ? t.formulaNational : t.formula}</span>
          </div>
        )}
      </section>

      {/* Results */}
      {!track ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line bg-paper-deep/60 p-6 text-center text-muted">{t.pickTrackFirst}</p>
      ) : (
        <section className="space-y-6">
          {score == null && <p className="text-sm font-medium text-crimson-700">{t.enterGrade}</p>}

          <div className="flex flex-wrap gap-2" role="group">
            {(["all", ...categoryIds.filter((c) => categoriesShown.has(c))] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={category === c}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  category === c ? "bg-navy-800 text-white" : "border border-line bg-white text-navy-800 hover:bg-navy-50"
                }`}
              >
                {c === "all" ? t.all : categoryNames[c][locale]}
              </button>
            ))}
          </div>

          <details className="rounded-[var(--radius-card)] border border-line bg-white px-5 py-3 text-sm" open>
            <summary className="cursor-pointer font-semibold text-navy-900">{t.legendTitle}</summary>
            <ul className="mt-3 space-y-2.5">
              {(["reach", "close", "file", "open", "far"] as const).map((g) => (
                <li key={g} className="flex gap-3">
                  <span className={`mt-0.5 h-fit shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${pill[g]}`}>{t.status[g]}</span>
                  <span className="leading-relaxed text-muted">{t.explain[g]}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted">{t.tapHint}</p>
          </details>

          {groupOrder.map((g) => {
            const rows = groups.get(g);
            if (!rows?.length) return null;
            return (
              <div key={g}>
                <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-navy-900">
                  <span className={`inline-block h-2.5 w-2.5 rounded-full ${dot[g]}`} aria-hidden />
                  {t.groups[g]} <span className="text-sm font-normal text-muted">({rows.length})</span>
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {rows.map((row) => (
                    <OptionCard key={row.option.id} row={row} locale={locale} />
                  ))}
                </div>
              </div>
            );
          })}

          {hidden > 0 && category === "all" && <p className="text-sm text-muted">{t.notForTrack(hidden)}</p>}
        </section>
      )}

      <aside className="rounded-[var(--radius-card)] border border-gold-400/60 bg-gold-100 p-5 text-sm leading-relaxed text-navy-900">
        <strong className="me-1">{t.disclaimerTitle}:</strong>
        {t.disclaimer}
      </aside>
    </div>
  );
}

const dot: Record<Status, string> = {
  reach: "bg-teal-700",
  close: "bg-gold-400",
  far: "bg-crimson-600",
  file: "bg-navy-700",
  open: "bg-teal-700",
  unknown: "bg-navy-700",
};

function OptionCard({ row, locale }: { row: Row; locale: Locale }) {
  const t = bacToolsStrings(locale);
  const { option, status, cutoff, score } = row;
  const diff = cutoff !== undefined && score != null ? score - cutoff : null;

  return (
    <article className="flex flex-col rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-crimson-600">{categoryNames[option.category][locale]}</p>
          <h3 className="mt-1 font-semibold leading-snug text-navy-900">{option.name[locale]}</h3>
        </div>
        <StatusPill status={status} locale={locale} />
      </div>

      <p className="mt-2 text-sm leading-relaxed text-muted">{option.about[locale]}</p>

      {cutoff !== undefined && (
        <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-sm text-muted">{option.kind === "minimum" ? t.minimum : t.lastCutoff}</span>
          <span className="font-display text-2xl font-semibold text-navy-900" dir="ltr">
            {fmt(cutoff, locale)}
          </span>
          {option.year && (
            <span className="text-xs text-muted">
              ({t.year} {option.year})
            </span>
          )}
          {diff != null && (
            <span className={`text-sm font-semibold ${diff >= 0 ? "text-teal-700" : status === "close" ? "text-amber-700" : "text-crimson-700"}`}>
              {diff >= 0 ? (
                <>
                  <bdi dir="ltr">+{fmt(diff, locale)}</bdi> {t.above}
                </>
              ) : (
                <>
                  {t.missing} <bdi dir="ltr">{fmt(-diff, locale)}</bdi>
                </>
              )}
            </span>
          )}
        </div>
      )}
      {option.formula === "national" && <p className="mt-1 text-xs text-muted">{t.nationalOnly}</p>}

      {option.note && <p className="mt-3 rounded-lg bg-paper-deep/70 px-3 py-2 text-sm leading-relaxed text-navy-900">{option.note[locale]}</p>}

      {option.apply && (
        <p className="mt-3 text-sm text-navy-900">
          {t.apply}{" "}
          {applyLinks[option.apply] ? (
            <a
              href={applyLinks[option.apply]}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="font-semibold text-navy-800 underline decoration-navy-800/30 underline-offset-2 hover:text-crimson-600"
            >
              www.{option.apply}
            </a>
          ) : (
            <bdi dir="ltr" className="font-semibold">{option.apply}</bdi>
          )}{" "}
          <span className="text-xs text-muted">({t.applyWhen})</span>
        </p>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted">
        <span>
          {t.source}: {option.source}
        </span>
        {option.url && (
          <a
            href={option.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-navy-800/20 px-3 py-1.5 text-sm font-semibold text-navy-800 hover:bg-navy-50"
          >
            {t.officialSite}
            <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
        )}
      </div>
    </article>
  );
}

function StatusPill({ status, locale }: { status: Status; locale: Locale }) {
  const t = bacToolsStrings(locale);
  const [open, setOpen] = useState(false);
  return (
    <span className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        title={t.explain[status]}
        aria-expanded={open}
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${pill[status]}`}
      >
        {t.status[status]}
        <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5 opacity-70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute end-0 top-full z-20 mt-2 block w-64 rounded-xl border border-line bg-white p-3 text-start text-xs font-normal leading-relaxed text-navy-900 shadow-card"
        >
          {t.explain[status]}
        </span>
      )}
    </span>
  );
}
