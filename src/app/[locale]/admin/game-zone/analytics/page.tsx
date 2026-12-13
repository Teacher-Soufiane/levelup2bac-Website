import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { LEVEL_LABEL, QTYPE_INFO, adminMessage, isQType } from "@/lib/game-zone/admin";
import { Card, EmptyState, ErrorBox, PageHead } from "@/components/game-zone-admin/ui";
import { btn, input, label } from "@/components/game-zone-admin/styles";

type A = {
  since: string;
  totals: { adventures: number; finished: number; abandoned: number; active: number; players: number; correct: number; wrong: number; xp: number };
  per_day: { day: string; adventures: number; finished: number; players: number }[];
  by_unit: { unit: number; adventures: number; finished: number; correct: number; wrong: number }[];
  by_difficulty: { difficulty: string; adventures: number; finished: number; correct: number; wrong: number }[];
  stopped_at: { stage: number; adventures: number }[];
  by_stage: { stage: number; answers: number; correct: number; median_seconds: number | null }[];
  by_type: { qtype: string; answers: number; correct: number }[];
  hardest: { id: string; qtype: string; prompt: string; unit: number; answers: number; correct: number }[];
};
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const DAYS = [7, 30, 90, 365];
const pct = (c: number, n: number) => (n ? Math.round((c / n) * 100) : 0);

/** Horizontal bars, one hue (magnitude). Each bar has its value written beside it and a tooltip. */
function Bars({ rows, max, suffix = "" }: { rows: { key: string; label: string; value: number; note?: string }[]; max: number; suffix?: string }) {
  return (
    <ul className="grid gap-2">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[minmax(6rem,9rem)_1fr_3.5rem] items-center gap-3 text-sm" title={`${r.label}: ${r.value}${suffix}${r.note ? ` · ${r.note}` : ""}`}>
          <span className="truncate text-navy-900">{r.label}</span>
          <span className="h-3 rounded-e-[4px] bg-navy-50">
            <span className="block h-full rounded-e-[4px] bg-[#2f5bea]" style={{ width: `${max ? Math.max(r.value ? 2 : 0, (r.value / max) * 100) : 0}%` }} />
          </span>
          <span className="text-right text-muted tabular-nums">
            {r.value}
            {suffix}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default async function AnalyticsPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/analytics">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const supabase = await createClient();
  const { data: games } = await supabase.from("gz_games").select("id, title").order("position").order("title");
  const game = (games ?? []).find((g) => g.id === one(sp.game)) ?? games?.[0];
  const days = DAYS.includes(Number(one(sp.days))) ? Number(one(sp.days)) : 30;
  const base = `/${locale}/admin/game-zone`;
  if (!game) return <EmptyState icon="📈" title="No game yet">Create a game first.</EmptyState>;
  const { data, error } = await supabase.rpc("gz_admin_analytics", { p_game: game.id, p_days: days });
  const a = data as A | null;
  const t = a?.totals;
  const answers = t ? t.correct + t.wrong : 0;
  const maxDay = Math.max(1, ...(a?.per_day ?? []).map((d) => d.adventures));
  const dayFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

  return (
    <>
      <PageHead title="Analytics" lead="How students play, from the real game records only." />
      <form className="mb-5 flex flex-wrap items-end gap-3" method="get">
        <div>
          <label className={label} htmlFor="an-game">
            Game
          </label>
          <select id="an-game" name="game" defaultValue={game.id} className={input}>
            {(games ?? []).map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="an-days">
            Period
          </label>
          <select id="an-days" name="days" defaultValue={String(days)} className={input}>
            {DAYS.map((d) => (
              <option key={d} value={d}>
                Last {d} days
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={btn.secondary}>
          Show
        </button>
      </form>

      {error ? (
        <ErrorBox>{adminMessage(error.message)}</ErrorBox>
      ) : !a || !t || t.adventures === 0 ? (
        <EmptyState icon="📈" title="No adventure in this period">
          Figures appear here once students play {game.title}. Try a longer period.
        </EmptyState>
      ) : (
        <div className="grid gap-6">
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {[
              ["Players", t.players.toLocaleString("en")],
              ["Adventures", t.adventures.toLocaleString("en")],
              ["Finished", `${pct(t.finished, t.adventures)}%`, `${t.finished} of ${t.adventures}`],
              ["In progress", t.active.toLocaleString("en")],
              ["Accuracy", answers ? `${pct(t.correct, answers)}%` : "—", `${answers.toLocaleString("en")} answers`],
              ["XP earned", t.xp.toLocaleString("en")],
            ].map(([k, v, n]) => (
              <Card key={k} className="p-4">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="text-2xl font-bold text-navy-900 tabular-nums">{v}</dd>
                {n && <dd className="text-xs text-muted">{n}</dd>}
              </Card>
            ))}
          </dl>

          <Card>
            <h3 className="font-semibold text-navy-900">Adventures started per day</h3>
            <div className="mt-4 flex h-40 items-end gap-[2px]" role="img" aria-label={`Adventures per day over the last ${days} days; busiest day ${maxDay}`}>
              {a.per_day.map((d) => (
                <div key={d.day} className="group relative flex h-full flex-1 items-end" title={`${dayFmt.format(new Date(d.day))}: ${d.adventures} adventures, ${d.finished} finished, ${d.players} players`}>
                  <span className="block w-full rounded-t-[4px] bg-[#2f5bea] group-hover:bg-navy-900" style={{ height: `${(d.adventures / maxDay) * 100}%`, minHeight: d.adventures ? 3 : 0 }} />
                </div>
              ))}
            </div>
            <div className="mt-1 flex justify-between border-t border-navy-100 pt-1 text-xs text-muted">
              <span>{dayFmt.format(new Date(a.per_day[0].day))}</span>
              <span>busiest day: {maxDay}</span>
              <span>{dayFmt.format(new Date(a.per_day[a.per_day.length - 1].day))}</span>
            </div>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <h3 className="font-semibold text-navy-900">Accuracy by unit</h3>
              <div className="mt-3">
                <Bars
                  max={100}
                  suffix="%"
                  rows={a.by_unit.map((u) => ({ key: String(u.unit), label: `Unit ${u.unit}`, value: pct(u.correct, u.correct + u.wrong), note: `${u.adventures} adventures, ${u.finished} finished` }))}
                />
              </div>
            </Card>
            <Card>
              <h3 className="font-semibold text-navy-900">Accuracy by stage</h3>
              <div className="mt-3">
                <Bars
                  max={100}
                  suffix="%"
                  rows={a.by_stage.map((s) => ({ key: String(s.stage), label: `Stage ${s.stage}`, value: pct(s.correct, s.answers), note: `${s.answers} answers${s.median_seconds !== null ? `, ${s.median_seconds} s typical answer time` : ""}` }))}
                />
              </div>
              <p className="mt-3 text-xs text-muted">
                Typical answer time (median, so one long pause does not skew it):{" "}
                {a.by_stage.map((s) => `stage ${s.stage} ${s.median_seconds ?? "—"} s`).join(" · ")}
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold text-navy-900">Accuracy by question type</h3>
              <div className="mt-3">
                <Bars
                  max={100}
                  suffix="%"
                  rows={a.by_type.map((q) => ({ key: q.qtype, label: isQType(q.qtype) ? QTYPE_INFO[q.qtype].label : q.qtype, value: pct(q.correct, q.answers), note: `${q.answers} answers` }))}
                />
              </div>
            </Card>
            <Card>
              <h3 className="font-semibold text-navy-900">Where unfinished adventures stopped</h3>
              {a.stopped_at.length === 0 ? (
                <p className="mt-3 text-sm text-muted">Every adventure in this period was finished.</p>
              ) : (
                <div className="mt-3">
                  <Bars
                    max={Math.max(...a.stopped_at.map((s) => s.adventures))}
                    rows={a.stopped_at.map((s) => ({ key: String(s.stage), label: s.stage > 5 ? "After stage 5" : `Stage ${s.stage}`, value: s.adventures }))}
                  />
                </div>
              )}
              <h4 className="mt-5 text-sm font-semibold text-navy-900">By difficulty</h4>
              <table className="mt-1 w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="py-1 font-semibold">Level</th>
                    <th className="py-1 text-right font-semibold">Adventures</th>
                    <th className="py-1 text-right font-semibold">Finished</th>
                    <th className="py-1 text-right font-semibold">Accuracy</th>
                  </tr>
                </thead>
                <tbody>
                  {a.by_difficulty.map((d) => (
                    <tr key={d.difficulty} className="border-t border-navy-100">
                      <td className="py-1">{LEVEL_LABEL[d.difficulty]}</td>
                      <td className="py-1 text-right tabular-nums">{d.adventures}</td>
                      <td className="py-1 text-right tabular-nums">{d.finished}</td>
                      <td className="py-1 text-right tabular-nums">{pct(d.correct, d.correct + d.wrong)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>

          <Card>
            <h3 className="font-semibold text-navy-900">Hardest questions</h3>
            <p className="text-xs text-muted">Lowest share of correct answers, among questions answered at least 3 times.</p>
            {a.hardest.length === 0 ? (
              <p className="mt-3 text-sm text-muted">Not enough answers yet.</p>
            ) : (
              <table className="mt-3 w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="py-1.5 font-semibold">Question</th>
                    <th className="py-1.5 font-semibold">Unit</th>
                    <th className="py-1.5 text-right font-semibold">Answers</th>
                    <th className="py-1.5 text-right font-semibold">Correct</th>
                  </tr>
                </thead>
                <tbody>
                  {a.hardest.map((h) => (
                    <tr key={h.id} className="border-t border-navy-100">
                      <td className="py-1.5">
                        <Link href={`${base}/questions/${h.id}`} className="text-navy-900 hover:underline">
                          {isQType(h.qtype) ? QTYPE_INFO[h.qtype].icon : ""} {h.prompt}
                        </Link>
                      </td>
                      <td className="py-1.5">{h.unit}</td>
                      <td className="py-1.5 text-right tabular-nums">{h.answers}</td>
                      <td className="py-1.5 text-right font-semibold tabular-nums">{pct(h.correct, h.answers)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
