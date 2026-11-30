import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { UnitWithLessons } from "@/lib/courses";
import type { LessonStatus } from "@/lib/quiz";

const COLORS = [
  { ring: "#1f2a6b", fill: "#2b3a8c", ribbon: "#c8102e" },
  { ring: "#a50d26", fill: "#c8102e", ribbon: "#1f2a6b" },
  { ring: "#b88a10", fill: "#e2b123", ribbon: "#1f2a6b" },
  { ring: "#0f6b62", fill: "#14897d", ribbon: "#e2b123" },
];

/** Published units with at least one published activity, and whether the student finished each one. */
export function unitBadges(units: UnitWithLessons[], statuses: Map<string, LessonStatus>) {
  return units
    .filter((u) => u.is_published && u.lessons.some((l) => l.is_published))
    .map((u) => {
      const lessons = u.lessons.filter((l) => l.is_published);
      return { id: u.id, title: u.title, earned: lessons.every((l) => statuses.get(l.id) === "completed") };
    });
}

function Medal({ n, earned }: { n: number; earned: boolean }) {
  const c = COLORS[(n - 1) % COLORS.length];
  return (
    <svg viewBox="0 0 64 72" className="h-16 w-14 drop-shadow-sm" aria-hidden>
      <path d="M20 44 12 70l12-6 6 8 6-24z" fill={earned ? c.ribbon : "#d9d4c7"} />
      <path d="M44 44l8 26-12-6-6 8-6-24z" fill={earned ? c.ribbon : "#cfc9ba"} />
      <circle cx="32" cy="28" r="26" fill={earned ? c.ring : "#e7e2d6"} />
      <circle cx="32" cy="28" r="20.5" fill={earned ? c.fill : "#f4f1ea"} stroke={earned ? "#ffffff55" : "#d9d4c7"} strokeWidth="1.5" strokeDasharray={earned ? undefined : "3 3"} />
      {earned ? (
        <>
          <text x="32" y="35" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff" fontFamily="ui-sans-serif, system-ui">
            {n}
          </text>
        </>
      ) : (
        <g stroke="#b3ab98" strokeWidth="2" fill="none" strokeLinecap="round">
          <rect x="25" y="26" width="14" height="11" rx="2" />
          <path d="M28 26v-3.5a4 4 0 0 1 8 0V26" />
        </g>
      )}
    </svg>
  );
}

/** "My badges": one medal per unit, coloured once the unit is finished. */
export function UnitBadges({ badges, t }: { badges: { id: string; title: string; earned: boolean }[]; t: Dictionary["badges"] }) {
  if (!badges.length) return null;
  const earned = badges.filter((b) => b.earned).length;
  return (
    <section className="unit-badges mb-8 rounded-2xl border border-line bg-white px-5 py-4 shadow-card" aria-label={t.title}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold text-navy-900">{t.title}</h2>
        <p className="badge-count text-sm font-medium text-muted">
          {earned === badges.length ? t.allDone : `${t.count.replace("{n}", String(earned)).replace("{total}", String(badges.length))} · ${t.lead}`}
        </p>
      </div>
      <ul className="mt-3 flex gap-3 overflow-x-auto pb-1">
        {badges.map((b, i) => (
          <li key={b.id} data-earned={b.earned} className={`unit-badge flex w-24 shrink-0 flex-col items-center text-center ${b.earned ? "" : "opacity-80"}`} title={b.earned ? `${t.earned} · ${b.title}` : t.toEarn}>
            <Medal n={i + 1} earned={b.earned} />
            <span className={`mt-1 line-clamp-2 text-xs font-medium ${b.earned ? "text-navy-900" : "text-muted"}`} dir="auto">
              {b.title}
            </span>
            <span className="sr-only">{b.earned ? t.earned : t.toEarn}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
