import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, type BankRow } from "@/lib/game-zone/admin";
import { StageEditor, type StageRow } from "@/components/game-zone-admin/stage-editor";
import { EmptyState, ErrorBox, PageHead } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
type Placed = { question_id: string; position: number; stage: number };

export default async function StagesPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/stages">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const base = `/${locale}/admin/game-zone`;
  const supabase = await createClient();

  const [{ data: games, error: gErr }, { data: units }] = await Promise.all([
    supabase.from("gz_games").select("id, title, units").order("position").order("title"),
    supabase.from("gz_units").select("unit, title, is_active").order("unit"),
  ]);
  if (gErr) return <ErrorBox>{adminMessage(gErr.message)}</ErrorBox>;
  if (!games?.length)
    return (
      <EmptyState icon="🗺️" title="No game yet" action={<Link href={`${base}/games/new`} className={btn.primary}>+ Create a game</Link>}>
        Stages belong to a game. Create a game first.
      </EmptyState>
    );

  const game = games.find((g) => g.id === one(sp.game)) ?? games[0];
  const stageNo = Math.min(5, Math.max(1, Number(one(sp.stage)) || 1));
  const gameUnits: number[] = game.units?.length ? game.units : [1];
  const unit = gameUnits.includes(Number(one(sp.unit))) ? Number(one(sp.unit)) : gameUnits[0];

  const cols = "id, unit, qtype, skill, area, difficulty, status, prompt, payload, updated_at, is_sample, kind";
  const [stagesRes, placedRes, poolRes, countsRes] = await Promise.all([
    supabase.from("gz_stages").select("*").eq("game_id", game.id).order("stage"),
    supabase
      .from("gz_game_questions")
      .select(`question_id, position, stage, gz_questions!inner(${cols})`)
      .eq("game_id", game.id)
      .eq("stage", stageNo)
      .eq("gz_questions.unit", unit)
      .order("position"),
    supabase.from("gz_questions").select(cols).eq("unit", unit).neq("status", "archived").order("qtype").order("id").limit(2000),
    // How many published questions each stage has for this unit (readiness).
    supabase
      .from("gz_game_questions")
      .select("stage, gz_questions!inner(unit, status)")
      .eq("game_id", game.id)
      .eq("gz_questions.unit", unit)
      .eq("gz_questions.status", "published"),
  ]);
  const err = stagesRes.error ?? placedRes.error ?? poolRes.error ?? countsRes.error;
  if (err) return <ErrorBox>{adminMessage(err.message)}</ErrorBox>;

  const stages = (stagesRes.data ?? []) as StageRow[];
  const stage = stages.find((s) => s.stage === stageNo);
  if (!stage) return <ErrorBox>This game has no stage {stageNo}.</ErrorBox>;
  type Q = BankRow & { kind: string };
  const placed = ((placedRes.data ?? []) as unknown as (Placed & { gz_questions: Q })[]).map((p) => p.gz_questions);
  const board = stage.mode === "board";
  const pool = ((poolRes.data ?? []) as Q[]).filter((q) => (board ? q.kind === "match" : q.kind !== "match"));
  const published: Record<number, number> = {};
  for (const r of (countsRes.data ?? []) as { stage: number }[]) published[r.stage] = (published[r.stage] ?? 0) + 1;

  return (
    <>
      <PageHead
        title="Stages"
        lead="Each game has 5 stages. Edit their texts and rules, and choose which questions each stage plays for each unit. Students' progress is never reset."
      />
      <StageEditor
        key={`${game.id}-${stageNo}-${unit}-${stage.updated_at}`}
        base={base}
        games={games.map((g) => ({ id: g.id, title: g.title }))}
        game={game.id}
        units={(units ?? []).filter((u) => gameUnits.includes(u.unit))}
        unit={unit}
        stages={stages}
        stage={stage}
        published={published}
        placed={placed}
        pool={pool}
      />
    </>
  );
}
