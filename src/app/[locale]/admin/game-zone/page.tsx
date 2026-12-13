import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, QTYPE_INFO, isQType } from "@/lib/game-zone/admin";
import { Card, EmptyState, ErrorBox, PageHead, Pill } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

type Stats = {
  questions: { total: number; published: number; draft: number; archived: number; no_explanation: number };
  by_unit: { unit: number; title: string; is_active: boolean; published: number; draft: number }[];
  by_type: { qtype: string; total: number; published: number }[];
  games: { total: number; live: number };
  players: number;
  sessions: { total: number; finished: number; started_7d: number; finished_7d: number };
  xp_total: number;
  answers: { total: number; correct: number };
  readiness: { unit: number; stage: number; title: string; need: number; is_active: boolean; mode: string; published: number }[];
  recent: { at: string; action: string; entity: string; entity_id: string; summary: string; by: string }[];
};

const nf = new Intl.NumberFormat("en-GB");
const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" });

export default async function GameAdminOverview({ params }: PageProps<"/[locale]/admin/game-zone">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const base = `/${locale}/admin/game-zone`;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_admin_stats", { p_game: "lost-treasure" });
  if (error) return <ErrorBox>{adminMessage(error.message)}</ErrorBox>;
  const s = data as Stats;
  const accuracy = s.answers.total ? Math.round((100 * s.answers.correct) / s.answers.total) : null;
  const stages = [...new Set(s.readiness.map((r) => r.stage))].map((n) => s.readiness.find((r) => r.stage === n)!);

  const tiles = [
    { label: "Published questions", value: nf.format(s.questions.published), sub: `${s.questions.draft} drafts · ${s.questions.archived} archived`, href: `${base}/questions` },
    { label: "Live games", value: `${s.games.live} / ${s.games.total}`, sub: "published and active", href: `${base}/games` },
    { label: "Players", value: nf.format(s.players), sub: `${s.sessions.finished} adventures finished`, href: `${base}/progress` },
    { label: "XP awarded", value: nf.format(s.xp_total), sub: accuracy === null ? "no answers yet" : `${accuracy}% of ${nf.format(s.answers.total)} answers correct`, href: `${base}/analytics` },
  ];

  return (
    <>
      <PageHead
        title="Overview"
        lead="The state of the Game Zone, from live data."
        actions={
          <>
            <Link href={`${base}/questions/new`} className={btn.primary}>
              + New question
            </Link>
            <Link href={`${base}/import`} className={btn.secondary}>
              Import CSV
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="group rounded-2xl border border-navy-100 bg-white p-5 transition hover:border-[#2f5bea] hover:shadow-md">
            <p className="text-sm font-medium text-muted">{t.label}</p>
            <p className="mt-1 font-display text-3xl font-semibold text-navy-900 tabular-nums">{t.value}</p>
            <p className="mt-1 text-xs text-muted">{t.sub}</p>
          </Link>
        ))}
      </div>

      {s.questions.no_explanation > 0 && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-300 bg-gold-100 px-5 py-3 text-sm text-navy-900">
          <span>
            ⚠ <b>{s.questions.no_explanation}</b> question{s.questions.no_explanation === 1 ? " has" : "s have"} no explanation yet, so{" "}
            {s.questions.no_explanation === 1 ? "it" : "they"} cannot be published.
          </span>
          <Link href={`${base}/questions?missing=explanation`} className="font-semibold text-[#2449c4] underline">
            Show them
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-6">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-100 px-5 py-4">
            <div>
              <h3 className="font-semibold text-navy-900">The Lost Treasure: which units are ready?</h3>
              <p className="text-xs text-muted">Published questions in each stage, for each unit. A stage needs at least its goal to be played.</p>
            </div>
            <Link href={`${base}/stages`} className={btn.ghost}>
              Manage stages →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead>
                <tr className="bg-navy-50/60 text-left text-xs font-semibold text-muted">
                  <th className="px-5 py-2.5">Unit</th>
                  {stages.map((st) => (
                    <th key={st.stage} className="px-2 py-2.5 text-center">
                      <span className="block text-navy-900">Stage {st.stage}</span>
                      <span className="font-normal">goal {st.need}</span>
                    </th>
                  ))}
                  <th className="px-5 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {s.by_unit.map((u) => {
                  const cells = s.readiness.filter((r) => r.unit === u.unit);
                  const playable = cells.filter((c) => c.is_active && c.published >= c.need).length;
                  return (
                    <tr key={u.unit} className="border-t border-navy-100/70">
                      <td className="px-5 py-2.5">
                        <span className="font-semibold text-navy-900">{u.unit}.</span> {u.title}
                        {!u.is_active && <span className="ms-2 text-xs text-muted">(off)</span>}
                      </td>
                      {cells.map((c) => {
                        const ok = c.published >= c.need;
                        return (
                          <td key={c.stage} className="px-2 py-2.5 text-center">
                            <Link
                              href={`${base}/stages?stage=${c.stage}&unit=${u.unit}`}
                              title={`${c.title}: ${c.published} published (goal ${c.need})`}
                              className={`inline-flex min-w-10 justify-center rounded-lg px-2 py-1 text-xs font-bold tabular-nums ${
                                !c.is_active ? "bg-navy-50 text-muted line-through" : ok ? "bg-teal-50 text-teal-800" : c.published ? "bg-gold-100 text-amber-800" : "bg-navy-50 text-muted"
                              }`}
                            >
                              {c.published}
                            </Link>
                          </td>
                        );
                      })}
                      <td className="px-5 py-2.5 text-right">
                        {!u.is_active ? (
                          <Pill>Unit off</Pill>
                        ) : playable === cells.length ? (
                          <Pill tone="green">Ready</Pill>
                        ) : playable > 0 ? (
                          <Pill tone="gold">{playable} of {cells.length} stages</Pill>
                        ) : (
                          <Pill>Not playable</Pill>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="grid content-start gap-6 lg:grid-cols-2">
          <Card>
            <h3 className="font-semibold text-navy-900">Questions by type</h3>
            {s.by_type.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No questions yet.</p>
            ) : (
              <ul className="mt-3 grid gap-2">
                {s.by_type.map((t) => {
                  const info = isQType(t.qtype) ? QTYPE_INFO[t.qtype] : null;
                  return (
                    <li key={t.qtype}>
                      <Link href={`${base}/questions?type=${t.qtype}`} className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-navy-50">
                        <span>
                          <span aria-hidden className="me-1.5">{info?.icon}</span>
                          {info?.label ?? t.qtype}
                        </span>
                        <span className="tabular-nums text-muted">
                          <b className="text-navy-900">{t.published}</b> / {t.total}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-navy-900">Recent changes</h3>
              <Link href={`${base}/activity`} className="text-xs font-semibold text-[#2449c4] hover:underline">
                All →
              </Link>
            </div>
            {s.recent.length === 0 ? (
              <EmptyState icon="🧾" title="No changes yet">Changes made in the Game Admin appear here.</EmptyState>
            ) : (
              <ul className="mt-3 grid gap-3">
                {s.recent.map((r, i) => (
                  <li key={i} className="text-sm">
                    <p className="text-navy-900">
                      <b className="capitalize">{r.action}</b> {r.entity.replace(/_/g, " ")} <span className="font-mono text-xs">{r.entity_id}</span>
                    </p>
                    <p className="text-xs text-muted">
                      {r.by} · {when.format(new Date(r.at))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {s.sessions.total === 0 && (
        <div className="mt-6">
          <EmptyState icon="🎮" title="No student has played yet">
            Student figures appear here once students start playing.
          </EmptyState>
        </div>
      )}
    </>
  );
}
