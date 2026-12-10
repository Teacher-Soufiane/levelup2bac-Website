"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/config";
import { calculatorStrings } from "@/lib/bac-tools/calculator-strings";
import {
  admissionWeights,
  parseMark,
  round2,
  subjects,
  tierFor,
  tiers,
  tracks,
  weightedAverage,
  weights,
  type Mode,
  type Part,
  type Tier,
} from "@/lib/bac-tools/calculator-data";
import type { TrackId } from "@/lib/bac-tools/orientation-data";

const FINDER_STORE = "lu_orientation";
const STATS = { attempts: "bacCalc_attempts", best: "bacCalc_best" };

type Result = {
  mode: Mode;
  marks: Partial<Record<Part, number>>;
  target: number | null;
  grade: number | null; // null when the national mark was left empty to compute the target
  tier: Tier | null;
  finderTrack: TrackId | null;
  attempts: number;
  best: number | null;
};

const toneClass: Record<Tier["tone"], string> = {
  t1: "bg-teal-50 text-teal-800",
  t2: "bg-navy-50 text-navy-800",
  t3: "bg-gold-100 text-amber-700",
  t4: "bg-paper-deep text-navy-900",
  t5: "bg-crimson-50 text-crimson-700",
};

const fmt = (n: number) => n.toFixed(2);
const plain = (n: number) => String(parseFloat(n.toFixed(2)));

function beep(freqs: number[]) {
  try {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    freqs.forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = ctx.currentTime + i * 0.14;
      o.frequency.value = f;
      o.type = "sine";
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.22);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + 0.25);
    });
    setTimeout(() => ctx.close().catch(() => {}), 1200);
  } catch {}
}

function confetti() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#112c73", "#aa0d1a", "#f1c956", "#14b8a6", "#1d3d8f"];
  for (let i = 0; i < 40; i++) {
    const d = document.createElement("span");
    d.className = "bac-confetti";
    d.style.left = Math.random() * 100 + "vw";
    d.style.background = colors[i % colors.length];
    d.style.animationDelay = Math.random() * 0.6 + "s";
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 3200);
  }
}

function readNum(key: string): number | null {
  try {
    const v = parseFloat(localStorage.getItem(key) ?? "");
    return Number.isFinite(v) ? v : null;
  } catch {
    return null;
  }
}

export function BacCalculator({ locale }: { locale: Locale }) {
  const t = calculatorStrings(locale);
  const [mode, setMode] = useState<Mode>("schooled");
  const [bySubject, setBySubject] = useState(false);
  const [trackId, setTrackId] = useState("");
  const [pathId, setPathId] = useState("");
  const [avg, setAvg] = useState<Record<Part, string>>({ regional: "", continuous: "", national: "" });
  const [regFinal, setRegFinal] = useState("");
  const [sems, setSems] = useState(["", ""]);
  const [regSubj, setRegSubj] = useState<string[]>([]);
  const [natSubj, setNatSubj] = useState<string[]>([]);
  const [target, setTarget] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [remark, setRemark] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const track = tracks.find((x) => x.id === trackId);
  const path = track?.paths.find((p) => p.id === pathId) ?? (track?.paths.length === 1 ? track.paths[0] : undefined);

  // Slot-machine style remark that lands on the right tier.
  useEffect(() => {
    if (!result?.tier) return;
    const final = result.tier.name[locale];
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      const id = setTimeout(() => setRemark(final), 0);
      return () => clearTimeout(id);
    }
    let step = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      step++;
      if (step >= 18) return setRemark(final);
      setRemark(tiers[step % tiers.length].name[locale]);
      timer = setTimeout(tick, 60 + step * 8);
    };
    timer = setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, [result, locale]);

  const err = (raw: string, allowEmpty = false) => {
    if (!submitted) return "";
    if (!raw.trim()) return allowEmpty ? "" : t.errEmpty;
    return parseMark(raw) == null ? t.errInvalid : "";
  };

  function chooseTrack(id: string) {
    setTrackId(id);
    const tr = tracks.find((x) => x.id === id);
    setPathId(tr && tr.paths.length === 1 ? tr.paths[0].id : "");
    setRegSubj([]);
    setNatSubj([]);
  }
  function choosePath(id: string) {
    setPathId(id);
    setRegSubj([]);
    setNatSubj([]);
  }

  function calculate() {
    setSubmitted(true);
    const targetRaw = target.trim();
    const targetVal = targetRaw ? parseMark(targetRaw) : null;
    let ok = !(targetRaw && targetVal == null);
    const marks: Partial<Record<Part, number>> = {};
    let finderTrack: TrackId | null = null;

    const need = (raw: string, part: Part) => {
      const v = parseMark(raw);
      if (v == null) ok = false;
      else marks[part] = v;
    };

    if (!bySubject) {
      need(avg.regional, "regional");
      if (mode === "schooled") need(avg.continuous, "continuous");
      if (avg.national.trim() || targetVal == null) need(avg.national, "national");
    } else {
      if (!path) {
        setFormError(t.errPath);
        return;
      }
      finderTrack = path.finderTrack;
      if (mode === "schooled") {
        need(regFinal, "regional");
        const s1 = parseMark(sems[0]);
        const s2 = parseMark(sems[1]);
        if (s1 == null || s2 == null) ok = false;
        else marks.continuous = (s1 + s2) / 2;
      } else {
        const r = weightedAverage(path.regional.map((_, i) => parseMark(regSubj[i] ?? "")), path.regional);
        if (r == null) ok = false;
        else marks.regional = r;
      }
      const natEmpty = path.national.every((_, i) => !(natSubj[i] ?? "").trim());
      if (!(natEmpty && targetVal != null)) {
        const n = weightedAverage(path.national.map((_, i) => parseMark(natSubj[i] ?? "")), path.national);
        if (n == null) ok = false;
        else marks.national = n;
      }
    }

    if (!ok) {
      setFormError(t.errForm);
      return;
    }
    setFormError("");

    let grade: number | null = null;
    let tier: Tier | null = null;
    let attempts = readNum(STATS.attempts) ?? 0;
    let best = readNum(STATS.best);
    if (marks.national !== undefined) {
      const w = weights[mode];
      grade = round2(Object.entries(w).reduce((s, [part, wt]) => s + (marks[part as Part] ?? 0) * (wt ?? 0), 0));
      tier = tierFor(grade);
      attempts += 1;
      if (best == null || grade > best) best = grade;
      try {
        localStorage.setItem(STATS.attempts, String(attempts));
        localStorage.setItem(STATS.best, String(best));
      } catch {}
      beep(grade >= 10 ? [523, 659, 784] : [330, 262]);
      if (grade >= 16) confetti();
    } else {
      beep([523, 659]);
    }
    setRemark("");
    setShareOpen(false);
    setResult({ mode, marks, target: targetVal, grade, tier, finderTrack, attempts, best });
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function restart() {
    setResult(null);
    setSubmitted(false);
    setFormError("");
    setAvg({ regional: "", continuous: "", national: "" });
    setRegFinal("");
    setSems(["", ""]);
    setRegSubj([]);
    setNatSubj([]);
    setTarget("");
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const seg = (active: boolean) =>
    `flex-1 rounded-xl border-2 px-3 py-3 text-sm font-semibold transition sm:text-base ${
      active ? "border-navy-800 bg-navy-50 text-navy-900" : "border-line bg-white text-navy-800 hover:bg-navy-50"
    }`;

  const pct = (w?: number) => (w == null ? "" : `${Math.round(w * 100)}%`);
  const w = weights[mode];

  return (
    <div ref={topRef} className="scroll-mt-24">
      {!result ? (
        <div className="space-y-4">
          <div className="flex gap-2" role="group">
            <button type="button" aria-pressed={mode === "schooled"} onClick={() => setMode("schooled")} className={seg(mode === "schooled")}>
              🏫 {t.schooled}
            </button>
            <button type="button" aria-pressed={mode === "free"} onClick={() => setMode("free")} className={seg(mode === "free")}>
              📖 {t.free}
            </button>
          </div>
          <div className="flex gap-2" role="group">
            <button type="button" aria-pressed={!bySubject} onClick={() => setBySubject(false)} className={seg(!bySubject)}>
              ✍️ {t.byAverages}
            </button>
            <button type="button" aria-pressed={bySubject} onClick={() => setBySubject(true)} className={seg(bySubject)}>
              📚 {t.bySubjects}
            </button>
          </div>

          {!bySubject ? (
            <div className="grid gap-4 md:grid-cols-3">
              <MarkField label={`📝 ${t.regional}`} weight={pct(w.regional)} value={avg.regional} error={err(avg.regional)} onChange={(v) => setAvg({ ...avg, regional: v })} />
              {mode === "schooled" && (
                <MarkField label={`📊 ${t.continuous}`} weight={pct(w.continuous)} value={avg.continuous} error={err(avg.continuous)} onChange={(v) => setAvg({ ...avg, continuous: v })} />
              )}
              <MarkField
                label={`🎯 ${t.national}`}
                weight={pct(w.national)}
                value={avg.national}
                error={err(avg.national, !!target.trim())}
                onChange={(v) => setAvg({ ...avg, national: v })}
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block rounded-2xl border border-line bg-white p-4 shadow-sm">
                  <span className="mb-2 block font-semibold text-navy-900">🎓 {t.track}</span>
                  <select value={trackId} onChange={(e) => chooseTrack(e.target.value)} className="w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 font-semibold text-navy-900">
                    <option value="">{t.chooseTrack}</option>
                    {tracks.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.name[locale]}
                      </option>
                    ))}
                  </select>
                </label>
                {track && track.paths.length > 1 && (
                  <label className="block rounded-2xl border border-line bg-white p-4 shadow-sm">
                    <span className="mb-2 block font-semibold text-navy-900">🧭 {t.path}</span>
                    <select value={pathId} onChange={(e) => choosePath(e.target.value)} className="w-full rounded-xl border-2 border-line bg-white px-3 py-2.5 font-semibold text-navy-900">
                      <option value="">{t.choosePath}</option>
                      {track.paths.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name[locale]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {path && (
                <div className="grid gap-4 md:grid-cols-2">
                  {mode === "schooled" ? (
                    <div className="space-y-4">
                      <MarkField label={`📝 ${t.regionalFinal}`} weight={pct(w.regional)} value={regFinal} error={err(regFinal)} onChange={setRegFinal} />
                      <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
                        <h3 className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-navy-800 px-3 py-2 text-sm font-semibold text-white">
                          <span>📊 {t.continuous}</span>
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs text-navy-900" dir="ltr">
                            {pct(w.continuous)}
                          </span>
                        </h3>
                        {[t.sem1, t.sem2].map((lbl, i) => {
                          const e = err(sems[i]);
                          return (
                            <div key={i} className={`mb-2 grid grid-cols-[1fr_5.5rem] items-center gap-2 rounded-xl border-2 p-2 ${e ? "border-crimson-600 bg-crimson-50" : "border-line"}`}>
                              <span className="text-sm font-medium text-navy-900">{lbl}</span>
                              <input
                                inputMode="decimal"
                                placeholder="0-20"
                                value={sems[i]}
                                aria-label={lbl}
                                onChange={(ev) => setSems(i === 0 ? [ev.target.value, sems[1]] : [sems[0], ev.target.value])}
                                className={`w-full rounded-lg border-2 bg-white px-2 py-2 text-center font-bold text-navy-900 outline-none focus:border-navy-700 ${e ? "border-crimson-600" : "border-line"}`}
                                dir="ltr"
                              />
                            </div>
                          );
                        })}
                        <p className="text-xs text-muted">{t.continuousNote}</p>
                      </div>
                    </div>
                  ) : (
                    <SubjectRows title={`📝 ${t.regional} · ${pct(w.regional)}`} coefs={path.regional} values={regSubj} setValues={setRegSubj} locale={locale} coefLabel={t.coef} errorFor={(r) => err(r)} />
                  )}
                  <SubjectRows title={`🎯 ${t.national} · ${pct(w.national)}`} coefs={path.national} values={natSubj} setValues={setNatSubj} allowEmpty={!!target.trim()} locale={locale} coefLabel={t.coef} errorFor={(r) => err(r)} />
                </div>
              )}
              <p className="text-xs text-muted">{t.coefSource}</p>
            </div>
          )}

          <MarkField
            label={`🏁 ${t.target} (${t.optional})`}
            value={target}
            onChange={setTarget}
            error={err(target, true)}
            hint={`💡 ${t.targetHint}`}
          />

          {formError && <p className="text-center font-semibold text-crimson-700" role="alert">{formError}</p>}
          <button
            type="button"
            onClick={calculate}
            className="w-full rounded-full bg-crimson-600 px-6 py-4 text-lg font-semibold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-crimson-700"
          >
            {t.calculate} 🎯
          </button>
        </div>
      ) : (
        <ResultView
          result={result}
          remark={remark}
          locale={locale}
          onAgain={restart}
          shareOpen={shareOpen}
          setShareOpen={setShareOpen}
          copied={copied}
          setCopied={setCopied}
        />
      )}
    </div>
  );
}

function MarkField({ label, value, onChange, weight, hint, error }: { label: string; value: string; onChange: (v: string) => void; weight?: string; hint?: string; error: string }) {
  return (
    <label className="block rounded-2xl border border-line bg-white p-4 shadow-sm">
      <span className="mb-2 flex items-center justify-between gap-2 font-semibold text-navy-900">
        <span>{label}</span>
        {weight && <span className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold text-navy-800" dir="ltr">{weight}</span>}
      </span>
      <input
        inputMode="decimal"
        autoComplete="off"
        placeholder="0 - 20"
        value={value}
        onChange={(ev) => onChange(ev.target.value)}
        className={`w-full rounded-xl border-2 bg-white px-3 py-2.5 text-center text-lg font-bold text-navy-900 outline-none transition focus:border-navy-700 ${error ? "border-crimson-600" : "border-line"}`}
        dir="ltr"
        aria-invalid={!!error}
      />
      {hint && <span className="mt-2 block text-xs leading-relaxed text-muted">{hint}</span>}
      {error && <span className="mt-1.5 block text-sm font-medium text-crimson-700">{error}</span>}
    </label>
  );
}

function SubjectRows({
  coefs,
  values,
  setValues,
  title,
  allowEmpty,
  locale,
  coefLabel,
  errorFor,
}: {
  coefs: [keyof typeof subjects, number][];
  values: string[];
  setValues: (v: string[]) => void;
  title: string;
  allowEmpty?: boolean;
  locale: Locale;
  coefLabel: string;
  errorFor: (raw: string) => string;
}) {
  const a = weightedAverage(coefs.map((_, i) => parseMark(values[i] ?? "")), coefs);
  const allEmpty = coefs.every((_, i) => !(values[i] ?? "").trim());
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-sm">
      <h3 className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-navy-800 px-3 py-2 text-sm font-semibold text-white">
        <span>{title}</span>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs text-navy-900" dir="ltr">
          {a == null ? "—" : fmt(a)}
        </span>
      </h3>
      <div className="space-y-2">
        {coefs.map(([sid, c], i) => {
          const raw = values[i] ?? "";
          const e = allowEmpty && allEmpty ? "" : errorFor(raw);
          return (
            <div key={sid + i} className={`grid grid-cols-[1fr_auto_5.5rem] items-center gap-2 rounded-xl border-2 p-2 ${e ? "border-crimson-600 bg-crimson-50" : "border-line"}`}>
              <span className="text-sm font-medium text-navy-900">{subjects[sid][locale]}</span>
              <span className="rounded-full bg-navy-50 px-2 py-0.5 text-xs text-navy-800">
                {coefLabel} <bdi dir="ltr">{c}</bdi>
              </span>
              <input
                inputMode="decimal"
                autoComplete="off"
                placeholder="0-20"
                value={raw}
                aria-label={subjects[sid][locale]}
                onChange={(ev) => {
                  const next = [...values];
                  next[i] = ev.target.value;
                  setValues(next);
                }}
                className={`w-full rounded-lg border-2 bg-white px-2 py-2 text-center font-bold text-navy-900 outline-none focus:border-navy-700 ${e ? "border-crimson-600" : "border-line"}`}
                dir="ltr"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ResultView({
  result,
  remark,
  locale,
  onAgain,
  shareOpen,
  setShareOpen,
  copied,
  setCopied,
}: {
  result: Result;
  remark: string;
  locale: Locale;
  onAgain: () => void;
  shareOpen: boolean;
  setShareOpen: (v: boolean) => void;
  copied: boolean;
  setCopied: (v: boolean) => void;
}) {
  const t = calculatorStrings(locale);
  const { mode, marks, target, grade, tier } = result;
  const w = weights[mode];
  const parts = (Object.keys(w) as Part[]).filter((p) => w[p] != null);
  const partName: Record<Part, string> = { regional: t.regional, continuous: t.continuous, national: t.national };

  // National mark needed for the target (may be <= 0 or > 20).
  const needed =
    target != null
      ? round2((target - parts.filter((p) => p !== "national").reduce((s, p) => s + (marks[p] ?? 0) * (w[p] ?? 0), 0)) / (w.national ?? 1))
      : null;

  const admission = marks.national !== undefined && marks.regional !== undefined ? round2(marks.regional * admissionWeights.regional + marks.national * admissionWeights.national) : null;
  // The chances finder uses the national and regional averages directly.
  const finderLink = `/${locale}/bac-tools/orientation`;
  const toFinder = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(FINDER_STORE) ?? "{}");
      localStorage.setItem(
        FINDER_STORE,
        JSON.stringify({
          ...saved,
          ...(result.finderTrack ? { track: result.finderTrack } : {}),
          national: plain(marks.national ?? 0),
          regional: plain(marks.regional ?? 0),
        }),
      );
    } catch {}
  };

  const siteUrl = typeof window !== "undefined" ? `${window.location.origin}/${locale}/bac-tools/calculator` : "";
  const share = grade != null && tier ? t.shareText(fmt(grade), tier.name[locale], siteUrl) : "";

  return (
    <div className="space-y-5 text-center">
      <p className="rounded-2xl bg-navy-800 px-4 py-3 font-semibold text-white">{grade != null ? `✅ ${t.yourAverage}` : `🏁 ${t.howMuchNational}`}</p>

      {grade != null && tier && (
        <>
          <div className="mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-full bg-navy-800 text-white shadow-card" dir="ltr">
            <span className="font-display text-4xl font-semibold">{fmt(grade)}</span>
            <span className="text-sm text-white/80">/20</span>
          </div>
          <p className="min-h-9 text-2xl font-bold text-navy-900" aria-live="polite">
            {remark}
          </p>
          <span className={`inline-block rounded-xl px-4 py-2 text-lg font-semibold ${toneClass[tier.tone]}`}>🏅 {locale === "ar" ? `${tier.name.ar} – Mention ${tier.name.fr}` : tier.name[locale]}</span>
          {grade < 10 && <p className="rounded-xl bg-crimson-50 p-3 font-semibold text-crimson-700">💡 {grade >= 7 ? t.resit : t.fail}</p>}
        </>
      )}

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <table className="w-full text-sm">
          <thead className="bg-paper-deep text-navy-900">
            <tr>
              <th className="p-2.5 text-start">{t.subjectCol}</th>
              <th className="p-2.5">{t.markCol}</th>
              <th className="p-2.5">{t.weightCol}</th>
              <th className="p-2.5">{t.totalCol}</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => {
              const m = marks[p];
              const isNeeded = m === undefined;
              const shown = isNeeded ? (needed! > 20 ? ">20" : fmt(Math.max(needed!, 0))) : fmt(m);
              const contrib = isNeeded ? (needed! > 20 ? "—" : fmt(Math.max(needed!, 0) * (w[p] ?? 0))) : fmt(m * (w[p] ?? 0));
              return (
                <tr key={p} className={`border-t border-line ${isNeeded ? "bg-gold-100 font-bold text-amber-700" : "text-navy-900"}`}>
                  <td className="p-2.5 text-start">
                    {partName[p]} {isNeeded && `(${t.required})`}
                  </td>
                  <td className="p-2.5" dir="ltr">{shown}</td>
                  <td className="p-2.5" dir="ltr">{Math.round((w[p] ?? 0) * 100)}%</td>
                  <td className="p-2.5" dir="ltr">{contrib}</td>
                </tr>
              );
            })}
            {grade != null && (
              <tr className="border-t border-line bg-navy-50 font-bold text-navy-900">
                <td className="p-2.5 text-start" colSpan={3}>
                  {t.average}
                </td>
                <td className="p-2.5" dir="ltr">{fmt(grade)}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {admission != null && (
        <div className="rounded-2xl border-2 border-crimson-600/25 bg-white p-5 text-start">
          <h3 className="font-semibold text-navy-900">🏛️ {t.admissionTitle}</h3>
          <p className="mt-1 font-display text-3xl font-semibold text-navy-900" dir="ltr">
            {fmt(admission)} <span className="text-base text-muted">/20</span>
          </p>
          <p className="text-xs text-muted">{t.admissionFormula}</p>
          <Link
            href={finderLink}
            onClick={toFinder}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-crimson-600 px-5 py-3 font-semibold text-white shadow-card transition hover:-translate-y-0.5 hover:bg-crimson-700"
          >
            🧭 {t.seeChances}
            <span aria-hidden className="rtl:-scale-x-100">→</span>
          </Link>
        </div>
      )}

      {target != null && needed != null && (
        <div className={`rounded-2xl border-2 p-5 text-start ${needed > 20 || needed >= 15 ? "border-crimson-600/40 bg-crimson-50" : "border-teal-700/30 bg-teal-50"}`}>
          <h3 className="font-semibold text-navy-900">🏁 {t.goalTitle}</h3>
          {needed > 20 ? (
            <p className="mt-1 text-navy-900">{t.goalImpossible(plain(target))}</p>
          ) : needed <= 0 ? (
            <p className="mt-1 text-navy-900">{t.goalDone(plain(target))}</p>
          ) : (
            <>
              <p className="mt-1 text-navy-900">{t.goalNeed(plain(target))}</p>
              <p className={`mt-2 font-display text-5xl font-semibold ${needed >= 15 ? "text-crimson-700" : "text-teal-700"}`} dir="ltr">
                {fmt(needed)} <span className="text-xl">/20</span>
              </p>
            </>
          )}
        </div>
      )}

      {grade != null && (
        <div className="flex justify-center gap-6 rounded-xl bg-paper-deep px-4 py-3 text-sm font-semibold text-navy-900">
          <span>
            🔁 {t.attempts}: <bdi dir="ltr">{result.attempts}</bdi>
          </span>
          <span>
            🏆 {t.best}: <bdi dir="ltr">{result.best != null ? fmt(result.best) : "-"}</bdi>
          </span>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2 print:hidden">
        <button type="button" onClick={onAgain} className="flex-1 basis-40 rounded-full border border-navy-800/20 bg-white px-5 py-3 font-semibold text-navy-800 hover:bg-navy-50">
          🔁 {t.again}
        </button>
        {grade != null && (
          <>
            <button type="button" onClick={() => window.print()} className="flex-1 basis-40 rounded-full border border-navy-800/20 bg-white px-5 py-3 font-semibold text-navy-800 hover:bg-navy-50">
              🖨️ {t.print}
            </button>
            <button type="button" onClick={() => setShareOpen(!shareOpen)} className="flex-1 basis-40 rounded-full bg-navy-800 px-5 py-3 font-semibold text-white hover:bg-navy-900">
              📤 {t.share}
            </button>
          </>
        )}
      </div>

      {shareOpen && share && (
        <div className="space-y-2 rounded-2xl border border-line bg-white p-4 print:hidden">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(share)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block rounded-full bg-[#16a34a] px-5 py-3 font-semibold text-white"
          >
            📱 WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(share).then(() => setCopied(true), () => {});
            }}
            className="w-full rounded-full border border-line px-5 py-3 font-semibold text-navy-800 hover:bg-navy-50"
          >
            📋 {copied ? t.copied : t.copy}
          </button>
        </div>
      )}
    </div>
  );
}
