import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage } from "@/lib/game-zone/admin";
import { RewardsEditor, type BadgeRow } from "@/components/game-zone-admin/rewards-editor";
import { ErrorBox, PageHead } from "@/components/game-zone-admin/ui";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function RewardsPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/rewards">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const supabase = await createClient();
  const [games, defs] = await Promise.all([
    supabase.from("gz_games").select("id, title").order("position").order("title"),
    supabase.from("gz_badge_defs").select("id, title, description, icon, game_id, rule, threshold, position, is_active").order("position").order("id"),
  ]);
  const err = games.error ?? defs.error;
  if (err) return <ErrorBox>{adminMessage(err.message)}</ErrorBox>;
  const game = (games.data ?? []).find((g) => g.id === one(sp.game)) ?? games.data?.[0];
  const [rules, earned, xp] = await Promise.all([
    game ? supabase.from("gz_reward_rules").select("rule, value").eq("game_id", game.id) : Promise.resolve({ data: [], error: null }),
    // How many students hold each badge (exact counts, no rows loaded).
    Promise.all(
      (defs.data ?? []).map(async (d) => {
        const { count } = await supabase.from("gz_badges").select("badge", { count: "exact", head: true }).eq("badge", d.id);
        return [d.id, count ?? 0] as const;
      }),
    ),
    supabase.from("gz_xp_events").select("amount", { count: "exact", head: true }),
  ]);
  const earnedBy = Object.fromEntries(earned);
  const badges: BadgeRow[] = (defs.data ?? []).map((d) => ({ ...d, earned: earnedBy[d.id] ?? 0 }) as BadgeRow);
  return (
    <>
      <PageHead
        title="Rewards"
        lead="XP values and badges. The database gives XP and badges itself (never the student's browser), each reward only once. Changing a value only affects XP earned from now on."
      />
      <RewardsEditor
        key={game?.id}
        games={games.data ?? []}
        game={game?.id ?? null}
        rules={Object.fromEntries((rules.data ?? []).map((r) => [r.rule, r.value]))}
        badges={badges}
        xpEvents={xp.count ?? 0}
        base={`/${locale}/admin/game-zone`}
      />
    </>
  );
}
