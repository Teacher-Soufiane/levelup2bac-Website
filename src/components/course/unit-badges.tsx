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

export function Medal({ n, earned, className = "h-16 w-14" }: { n: number; earned: boolean; className?: string }) {
  const c = COLORS[(n - 1) % COLORS.length];
  return (
    <svg viewBox="0 0 64 72" className={`${className} shrink-0 drop-shadow-sm`} aria-hidden>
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

/**
 * The unit badges as one compact row, on the same line as the Grid / List
 * switch: grey with a lock until the student finishes the unit, then coloured.
 */
export function UnitBadgeRow({ badges, t }: { badges: { id: string; title: string; earned: boolean }[]; t: Dictionary["badges"] }) {
  if (!badges.length) return null;
  const earned = badges.filter((b) => b.earned).length;
  return (
    <section className="unit-badge-row flex min-w-0 items-center gap-3" aria-label={t.title}>
      <div className="hidden shrink-0 text-center sm:block">
        <p className="text-xs font-bold uppercase tracking-wider text-navy-900">{t.title}</p>
        <p className="badge-count text-sm font-semibold text-crimson-600">
          <bdi dir="ltr">
            {earned}/{badges.length}
          </bdi>
        </p>
      </div>
      <ul className="flex min-w-0 gap-1.5 overflow-x-auto pb-1">
        {badges.map((b, i) => (
          <li
            key={b.id}
            data-earned={b.earned}
            className={`unit-badge flex w-10 shrink-0 flex-col items-center transition ${b.earned ? "" : "opacity-70"}`}
            title={`${t.unit} ${i + 1} · ${b.title} · ${b.earned ? t.earned : t.toEarn}`}
          >
            <Medal n={i + 1} earned={b.earned} className="h-11 w-10" />
            <span className={`text-[11px] font-bold leading-none ${b.earned ? "text-crimson-600" : "text-muted"}`}>{i + 1}</span>
            <span className="sr-only">
              {b.title}: {b.earned ? t.earned : t.toEarn}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
