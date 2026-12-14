import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage } from "@/lib/game-zone/admin";
import { Card, EmptyState, ErrorBox, PageHead } from "@/components/game-zone-admin/ui";
import { btn, input, label } from "@/components/game-zone-admin/styles";

const PAGE = 25;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
type Student = {
  id: string;
  name: string | null;
  email: string | null;
  adventures: number;
  finished: number;
  active: number;
  correct: number;
  wrong: number;
  xp: number;
  badges: number;
  last_played: string;
  units: number[];
};

export default async function ProgressPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/progress">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 80);
  const page = Math.max(1, Math.min(1000, Number(one(sp.page)) || 1));
  const supabase = await createClient();
  const { data: games } = await supabase.from("gz_games").select("id, title").order("position").order("title");
  const game = (games ?? []).find((g) => g.id === one(sp.game))?.id ?? "";
  const { data, error } = await supabase.rpc("gz_admin_students", { p_game: game || null, p_q: q || null, p_limit: PAGE, p_offset: (page - 1) * PAGE });
  const base = `/${locale}/admin/game-zone`;
  const res = data as { total: number; rows: Student[] } | null;
  const pages = Math.max(1, Math.ceil((res?.total ?? 0) / PAGE));
  const href = (p: number) => `${base}/progress?${new URLSearchParams({ ...(q && { q }), ...(game && { game }), page: String(p) })}`;
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Africa/Casablanca" });

  return (
    <>
      <PageHead title="Student Progress" lead="Every student who has played, from the real game records. Click a student to see their adventures." />
      <form className="mb-5 flex flex-wrap items-end gap-3" method="get">
        <div>
          <label className={label} htmlFor="sp-q">
            Search
          </label>
          <input id="sp-q" name="q" type="search" defaultValue={q} placeholder="Name or email" className={`${input} w-64`} />
        </div>
        <div>
          <label className={label} htmlFor="sp-game">
            Game
          </label>
          <select id="sp-game" name="game" defaultValue={game} className={input}>
            <option value="">All games</option>
            {(games ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btn.secondary}>
          Show
        </button>
        {(q || game) && (
          <Link href={`${base}/progress`} className={btn.ghost}>
            Clear
          </Link>
        )}
      </form>
      {error ? (
        <ErrorBox>{adminMessage(error.message)}</ErrorBox>
      ) : !res || res.rows.length === 0 ? (
        <EmptyState icon="👩‍🎓" title={q || game ? "No student matches" : "No student has played yet"}>
          {q || game ? "Try another search." : "As soon as students play, their progress appears here."}
        </EmptyState>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="bg-navy-50 text-xs text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Student</th>
                <th className="px-3 py-2.5 text-right font-semibold">Adventures</th>
                <th className="px-3 py-2.5 text-right font-semibold">Finished</th>
                <th className="px-3 py-2.5 text-right font-semibold">Accuracy</th>
                <th className="px-3 py-2.5 text-right font-semibold">XP</th>
                <th className="px-3 py-2.5 text-right font-semibold">Badges</th>
                <th className="px-3 py-2.5 font-semibold">Units</th>
                <th className="px-4 py-2.5 font-semibold">Last played</th>
              </tr>
            </thead>
            <tbody>
              {res.rows.map((s) => {
                const total = s.correct + s.wrong;
                return (
                  <tr key={s.id} className="border-t border-navy-100 hover:bg-navy-50/50">
                    <td className="px-4 py-2.5">
                      <Link href={`${base}/progress/${s.id}`} className="font-semibold text-navy-900 hover:underline">
                        {s.name || s.email || "Student"}
                      </Link>
                      {s.name && s.email && <span className="block text-xs text-muted">{s.email}</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">
                      {s.adventures}
                      {s.active > 0 && <span className="block text-xs text-muted">{s.active} in progress</span>}
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{s.finished}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{total ? `${Math.round((s.correct / total) * 100)}%` : "—"}</td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{s.xp.toLocaleString("en")}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{s.badges}</td>
                    <td className="px-3 py-2.5 text-xs text-muted">{s.units.map((u) => (u === 0 ? "All" : u)).join(", ")}</td>
                    <td className="px-4 py-2.5 text-xs text-muted">{fmt.format(new Date(s.last_played))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pages">
          {page > 1 ? <Link href={href(page - 1)} className={btn.secondary}>← Previous</Link> : <span />}
          <span className="text-muted">
            Page {page} of {pages} · {res?.total} students
          </span>
          {page < pages ? <Link href={href(page + 1)} className={btn.secondary}>Next →</Link> : <span />}
        </nav>
      )}
    </>
  );
}
