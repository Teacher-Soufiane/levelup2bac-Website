import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { EditorData, EditorStage } from "@/components/game-zone-admin/question-editor";

/** Units, skills and game stages for the question editor and the bank filters. RLS: admins read all. */
export async function loadEditorData(): Promise<EditorData & { games: { id: string; title: string }[] }> {
  const supabase = await createClient();
  const [units, areas, stages, games] = await Promise.all([
    supabase.from("gz_units").select("unit, title").order("unit"),
    supabase.from("gz_areas").select("id, title, is_active").order("position"),
    supabase.from("gz_stages").select("game_id, stage, title, mode, is_active").order("game_id").order("stage"),
    supabase.from("gz_games").select("id, title, position, category, category_only").order("position").order("title"),
  ]);
  const gameTitle = new Map((games.data ?? []).map((g) => [g.id as string, g.title as string]));
  // A game set to one skill only takes questions of that skill.
  const onlyArea = new Map((games.data ?? []).map((g) => [g.id as string, g.category_only ? (g.category as string) : null]));
  const order = new Map((games.data ?? []).map((g, i) => [g.id as string, i]));
  return {
    units: (units.data ?? []) as EditorData["units"],
    areas: (areas.data ?? []) as EditorData["areas"],
    games: (games.data ?? []).map((g) => ({ id: g.id as string, title: g.title as string })),
    stages: ((stages.data ?? []) as Omit<EditorStage, "game_title" | "only_area">[])
      .map((s) => ({ ...s, game_title: gameTitle.get(s.game_id) ?? s.game_id, only_area: onlyArea.get(s.game_id) ?? null }))
      .sort((a, b) => (order.get(a.game_id) ?? 99) - (order.get(b.game_id) ?? 99) || a.stage - b.stage),
  };
}

/** Adventures played and questions placed, per game (exact counts, no rows loaded). */
export async function gameCounts(ids: string[]) {
  const supabase = await createClient();
  const out: Record<string, { plays: number; questions: number }> = {};
  await Promise.all(
    ids.map(async (id) => {
      const [s, q] = await Promise.all([
        supabase.from("gz_sessions").select("id", { count: "exact", head: true }).eq("game_id", id),
        supabase.from("gz_game_questions").select("question_id", { count: "exact", head: true }).eq("game_id", id),
      ]);
      out[id] = { plays: s.count ?? 0, questions: q.count ?? 0 };
    }),
  );
  return out;
}
