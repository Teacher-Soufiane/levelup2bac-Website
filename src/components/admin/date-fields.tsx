"use client";

import { useState } from "react";

const sel = "rounded-xl border border-line bg-white px-3 py-2.5 text-base text-ink shadow-sm outline-none focus:border-navy-700 focus:ring-4 focus:ring-navy-100";

/**
 * A date as three menus, always day / month / year from left to right
 * (whatever the browser's language). Sends YYYY-MM-DD, or "" when empty.
 */
export function DayMonthYear({ name, defaultValue, labels }: { name: string; defaultValue: string; labels: { day: string; month: string; year: string } }) {
  const [y0, m0, d0] = /^\d{4}-\d{2}-\d{2}$/.test(defaultValue) ? defaultValue.split("-") : ["", "", ""];
  const [d, setD] = useState(d0);
  const [m, setM] = useState(m0);
  const [y, setY] = useState(y0);
  const now = new Date().getFullYear();
  const years = Array.from({ length: 6 }, (_, i) => String(now - 1 + i));
  const pad = (n: number) => String(n).padStart(2, "0");
  // A day that doesn't exist in the month (31/02) moves back to the month's last day.
  const last = y && m ? new Date(Number(y), Number(m), 0).getDate() : 31;
  const day = d && Number(d) > last ? pad(last) : d;
  const value = day && m && y ? `${y}-${m}-${day}` : "";
  return (
    <div dir="ltr" className="flex gap-2">
      <input type="hidden" name={name} value={value} />
      <select aria-label={labels.day} value={day} onChange={(e) => setD(e.target.value)} className={sel}>
        <option value="">{labels.day}</option>
        {Array.from({ length: 31 }, (_, i) => pad(i + 1)).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <select aria-label={labels.month} value={m} onChange={(e) => setM(e.target.value)} className={sel}>
        <option value="">{labels.month}</option>
        {Array.from({ length: 12 }, (_, i) => pad(i + 1)).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      <select aria-label={labels.year} value={y} onChange={(e) => setY(e.target.value)} className={sel}>
        <option value="">{labels.year}</option>
        {(y0 && !years.includes(y0) ? [y0, ...years] : years).map((v) => (
          <option key={v} value={v}>
            {v}
          </option>
        ))}
      </select>
      {value && (
        <button type="button" onClick={() => { setD(""); setM(""); setY(""); }} className="px-2 text-xl text-muted hover:text-crimson-700" aria-label="×">
          ×
        </button>
      )}
    </div>
  );
}
