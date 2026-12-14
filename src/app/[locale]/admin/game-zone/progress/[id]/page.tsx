import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { LEVEL_LABEL, QTYPE_INFO, adminMessage, isQType } from "@/lib/game-zone/admin";
import { Card, EmptyState, ErrorBox, PageHead, Pill } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

type Rec = {
  id: string;
  name: string | null;
  email: string | null;
  xp: number;
  sessions: {
    id: string;
    game_title: string;
    unit: number;
    difficulty: string;
    status: "active" | "finished" | "abandoned";
    stage: number;
    stage_plan: number[];
    keys: number;
    score: number;
    xp: number;
    correct: number;
    wrong: number;
    best_combo: number;
    started_at: string;
    finished_at: string | null;
  }[];
  by_unit: { unit: number; adventures: number; finished: number; correct: number; wrong: number; best: number }[];
  badges: { id: string; title: string; icon: string; description: string; earned_at: string }[];
  missed: { id: string; qtype: string; prompt: string; unit: number; wrong: number; answers: number }[];
};
const STATUS = { active: ["In progress", "cobalt"], finished: ["Finished", "green"], abandoned: ["Stopped", "navy"] } as const;
const pct = (c: number, w: number) => (c + w ? `${Math.round((c / (c + w)) * 100)}%` : "—");

export default async function StudentPage({ params }: PageProps<"/[locale]/admin/game-zone/progress/[id]">) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("gz_admin_student", { p_user: id });
  const base = `/${locale}/admin/game-zone`;
  if (error) {
    if (error.message.includes("not_found")) notFound();
    return <ErrorBox>{adminMessage(error.message)}</ErrorBox>;
  }
  const r = data as Rec;
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Casablanca" });
  const correct = r.sessions.reduce((t, s) => t + s.correct, 0);
  const wrong = r.sessions.reduce((t, s) => t + s.wrong, 0);
  return (
    <>
      <Link href={`${base}/progress`} className={`${btn.ghost} mb-2`}>
        ← Student Progress
      </Link>
      <PageHead title={r.name || r.email || "Student"} lead={r.name ? (r.email ?? undefined) : undefined} />
      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Game Zone XP", r.xp.toLocaleString("en")],
          ["Adventures", `${r.sessions.length}`],
          ["Finished", `${r.sessions.filter((s) => s.status === "finished").length}`],
          ["Accuracy", pct(correct, wrong)],
        ].map(([t, v]) => (
          <Card key={t} className="p-4">
            <dt className="text-xs text-muted">{t}</dt>
            <dd className="text-2xl font-bold text-navy-900 tabular-nums">{v}</dd>
          </Card>
        ))}
      </dl>
      {r.sessions.length === 0 ? (
        <EmptyState icon="🎮" title="No adventure yet">This student has not played the Game Zone.</EmptyState>
      ) : (
        <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Card className="overflow-x-auto p-0">
            <h3 className="px-5 pt-4 font-semibold text-navy-900">Adventures</h3>
            <table className="mt-2 w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-navy-50 text-xs text-muted">
                <tr>
                  <th className="px-5 py-2 font-semibold">Started</th>
                  <th className="px-3 py-2 font-semibold">Game · unit</th>
                  <th className="px-3 py-2 font-semibold">Status</th>
                  <th className="px-3 py-2 text-right font-semibold">Keys</th>
                  <th className="px-3 py-2 text-right font-semibold">Accuracy</th>
                  <th className="px-5 py-2 text-right font-semibold">XP</th>
                </tr>
              </thead>
              <tbody>
                {r.sessions.map((s) => (
                  <tr key={s.id} className="border-t border-navy-100">
                    <td className="px-5 py-2 text-xs text-muted">{fmt.format(new Date(s.started_at))}</td>
                    <td className="px-3 py-2">
                      {s.game_title} · {s.unit === 0 ? "All units" : `Unit ${s.unit}`}
                      <span className="block text-xs text-muted">{LEVEL_LABEL[s.difficulty]}</span>
                    </td>
                    <td className="px-3 py-2">
                      <Pill tone={STATUS[s.status][1]}>{STATUS[s.status][0]}</Pill>
                      {s.status !== "finished" && <span className="block text-xs text-muted">at stage {Math.min(s.stage, 5)}</span>}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">
                      {s.keys} / {s.stage_plan.length}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{pct(s.correct, s.wrong)}</td>
                    <td className="px-5 py-2 text-right font-semibold tabular-nums">+{s.xp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <div className="grid content-start gap-6">
            <Card>
              <h3 className="font-semibold text-navy-900">By unit</h3>
              <table className="mt-2 w-full text-left text-sm">
                <thead className="text-xs text-muted">
                  <tr>
                    <th className="py-1.5 font-semibold">Unit</th>
                    <th className="py-1.5 text-right font-semibold">Played</th>
                    <th className="py-1.5 text-right font-semibold">Finished</th>
                    <th className="py-1.5 text-right font-semibold">Accuracy</th>
                    <th className="py-1.5 text-right font-semibold">Best score</th>
                  </tr>
                </thead>
                <tbody>
                  {r.by_unit.map((u) => (
                    <tr key={u.unit} className="border-t border-navy-100">
                      <td className="py-1.5">{u.unit === 0 ? "All" : u.unit}</td>
                      <td className="py-1.5 text-right tabular-nums">{u.adventures}</td>
                      <td className="py-1.5 text-right tabular-nums">{u.finished}</td>
                      <td className="py-1.5 text-right tabular-nums">{pct(u.correct, u.wrong)}</td>
                      <td className="py-1.5 text-right tabular-nums">{u.best}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
            <Card>
              <h3 className="font-semibold text-navy-900">Badges</h3>
              {r.badges.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No badge yet.</p>
              ) : (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {r.badges.map((b) => (
                    <li key={b.id} title={`${b.description} · ${fmt.format(new Date(b.earned_at))}`} className="rounded-full bg-navy-50 px-3 py-1 text-sm font-semibold text-navy-900">
                      {b.icon} {b.title}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
            <Card>
              <h3 className="font-semibold text-navy-900">Most missed questions</h3>
              {r.missed.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No wrong answer so far.</p>
              ) : (
                <ul className="mt-2 grid gap-1.5 text-sm">
                  {r.missed.map((m) => (
                    <li key={m.id} className="flex items-start justify-between gap-3 border-t border-navy-100 pt-1.5">
                      <Link href={`${base}/questions/${m.id}`} className="min-w-0 text-navy-900 hover:underline">
                        <span className="line-clamp-1">
                          {isQType(m.qtype) ? QTYPE_INFO[m.qtype].icon : ""} {m.prompt}
                        </span>
                        <span className="text-xs text-muted">Unit {m.unit}</span>
                      </Link>
                      <span className="shrink-0 text-xs text-muted tabular-nums">
                        {m.wrong} wrong / {m.answers}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
