"use client";

import { useEffect, useRef, useState } from "react";

type Tab = { key: string; label: string; values: number[]; money?: boolean };

/** Rounds the top of the axis up to a friendly number (1, 2, 5 × 10ⁿ). */
function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

/**
 * One trend at a time, picked with tabs (new sign-ups, revenue…).
 * Line + soft area, recessive grid, crosshair tooltip on hover or tap.
 */
export function TrendChart({
  tabs,
  labels,
  tooltipDates,
  locale,
  currency,
  emptyLabel,
  tableLabel,
}: {
  tabs: Tab[];
  labels: string[];
  tooltipDates: string[];
  locale: string;
  currency: string;
  emptyLabel: string;
  tableLabel: string;
}) {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const tab = tabs[active];
  const values = tab.values;
  const n = values.length;
  const nf = new Intl.NumberFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-US", { maximumFractionDigits: 0 });
  const fmt = (v: number) => (tab.money ? `${nf.format(v)} ${currency}` : nf.format(v));

  const H = 240;
  const pad = { top: 12, right: 12, bottom: 28, left: 44 };
  const iw = width - pad.left - pad.right;
  const ih = H - pad.top - pad.bottom;
  const max = niceMax(Math.max(0, ...values));
  const x = (i: number) => pad.left + (n <= 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v: number) => pad.top + ih - (v / max) * ih;
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const area = `${line}L${x(n - 1).toFixed(1)},${pad.top + ih}L${x(0).toFixed(1)},${pad.top + ih}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 90))));
  const total = values.reduce((a, b) => a + b, 0);
  const showDots = n <= 31;

  const pick = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || n === 0) return;
    const px = clientX - r.left - pad.left;
    setHover(Math.max(0, Math.min(n - 1, Math.round((px / iw) * (n - 1)))));
  };

  return (
    <div>
      <div role="tablist" className="trend-tabs flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t, i) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => {
              setActive(i);
              setHover(null);
            }}
            className={`trend-tab-${t.key} -mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition ${
              i === active ? "border-crimson-600 text-navy-900" : "border-transparent text-muted hover:text-navy-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        <span className="trend-total font-display text-3xl font-semibold text-navy-900">{fmt(total)}</span>
        {total === 0 && <span className="ms-2">{emptyLabel}</span>}
      </p>
      <div
        ref={box}
        dir="ltr"
        className="trend-chart relative mt-2 select-none"
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setHover(null)}
      >
        <svg width={width} height={H} role="img" aria-label={`${tab.label}: ${fmt(total)}`} className="block max-w-full">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="currentColor" className="text-line" strokeWidth={1} />
              <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" className="fill-muted text-[11px]">
                {nf.format(t)}
              </text>
            </g>
          ))}
          {labels.map((l, i) =>
            (i % every === 0 && n - 1 - i >= every / 2) || i === n - 1 ? (
              <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} className="fill-muted text-[11px]">
                {l}
              </text>
            ) : null,
          )}
          <path d={area} className="fill-navy-800/10" />
          <path d={line} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" className="text-navy-800" />
          {showDots &&
            values.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={hover === i ? 5 : 3} className="fill-navy-800 stroke-white" strokeWidth={2} />)}
          {hover !== null && (
            <>
              <line x1={x(hover)} x2={x(hover)} y1={pad.top} y2={pad.top + ih} stroke="currentColor" className="text-navy-700/40" strokeDasharray="3 3" />
              {!showDots && <circle cx={x(hover)} cy={y(values[hover])} r={5} className="fill-navy-800 stroke-white" strokeWidth={2} />}
            </>
          )}
        </svg>
        {hover !== null && (
          <div
            role="status"
            className="trend-tooltip pointer-events-none absolute top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border border-line bg-white px-3 py-2 text-xs shadow-card"
            style={{ left: Math.max(70, Math.min(width - 70, x(hover))) }}
          >
            <p className="font-semibold text-navy-900">{tooltipDates[hover]}</p>
            <p className="mt-0.5 text-ink">
              {tab.label}: <span className="font-semibold">{fmt(values[hover])}</span>
            </p>
          </div>
        )}
      </div>
      <details className="mt-2 text-sm">
        <summary className="cursor-pointer text-muted hover:text-navy-800">{tableLabel}</summary>
        <table className="trend-table mt-2 w-full text-start text-sm">
          <tbody>
            {values.map((v, i) => (
              <tr key={i} className="border-t border-line">
                <td className="py-1 text-muted">{tooltipDates[i]}</td>
                <td className="py-1 text-end font-medium text-navy-900">{fmt(v)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
