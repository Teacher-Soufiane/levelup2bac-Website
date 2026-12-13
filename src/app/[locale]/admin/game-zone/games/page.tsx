import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { courseImageUrl } from "@/lib/course-page";
import { adminMessage } from "@/lib/game-zone/admin";
import { GameCards, type GameCard } from "@/components/game-zone-admin/game-cards";
import { EmptyState, ErrorBox, PageHead } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

export default async function GamesPage({ params }: PageProps<"/[locale]/admin/game-zone/games">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const base = `/${locale}/admin/game-zone`;
  const supabase = await createClient();
  const [{ data, error }, areas] = await Promise.all([
    supabase
      .from("gz_games")
      .select("id, title, description, thumbnail_path, category, difficulty, units, position, is_published, is_active, updated_at, gz_sessions(count), gz_game_questions(count)")
      .order("position")
      .order("title"),
    supabase.from("gz_areas").select("id, title"),
  ]);
  if (error) return <ErrorBox>{adminMessage(error.message)}</ErrorBox>;
  const areaTitle = Object.fromEntries((areas.data ?? []).map((a) => [a.id, a.title]));
  type Row = Omit<GameCard, "plays" | "questions" | "thumb" | "categoryTitle"> & {
    thumbnail_path: string | null;
    gz_sessions: { count: number }[];
    gz_game_questions: { count: number }[];
  };
  const games: GameCard[] = ((data ?? []) as unknown as Row[]).map((g) => ({
    id: g.id,
    title: g.title,
    description: g.description,
    category: g.category,
    categoryTitle: areaTitle[g.category] ?? g.category,
    difficulty: g.difficulty,
    units: g.units,
    position: g.position,
    is_published: g.is_published,
    is_active: g.is_active,
    updated_at: g.updated_at,
    thumb: courseImageUrl(g.thumbnail_path),
    plays: g.gz_sessions?.[0]?.count ?? 0,
    questions: g.gz_game_questions?.[0]?.count ?? 0,
  }));

  return (
    <>
      <PageHead
        title="Games"
        lead="Every game of the Game Zone. Students only see games that are published and switched on."
        actions={
          <Link href={`${base}/games/new`} className={btn.primary}>
            + New game
          </Link>
        }
      />
      {games.length === 0 ? (
        <EmptyState
          icon="🎮"
          title="No game yet"
          action={
            <Link href={`${base}/games/new`} className={btn.primary}>
              + Create a game
            </Link>
          }
        >
          Create a game, then add questions to its stages.
        </EmptyState>
      ) : (
        <GameCards games={games} base={base} locale={locale} />
      )}
    </>
  );
}
