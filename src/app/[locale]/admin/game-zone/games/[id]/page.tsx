import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { loadEditorData } from "@/lib/game-zone/admin-server";
import type { GameInput } from "../../actions";
import { GameForm } from "@/components/game-zone-admin/game-form";

export default async function EditGamePage({ params }: PageProps<"/[locale]/admin/game-zone/games/[id]">) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^[a-z0-9-]{2,40}$/.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: g }, data] = await Promise.all([
    supabase
      .from("gz_games")
      .select("id, title, description, instructions, thumbnail_path, category, difficulty, units, position, is_published, is_active, gz_sessions(count), gz_game_questions(count)")
      .eq("id", id)
      .maybeSingle(),
    loadEditorData(),
  ]);
  if (!g) notFound();
  const { gz_sessions, gz_game_questions, ...game } = g as unknown as GameInput & { gz_sessions: { count: number }[]; gz_game_questions: { count: number }[] };
  return (
    <GameForm
      key={id}
      isNew={false}
      base={`/${locale}/admin/game-zone`}
      locale={locale}
      units={data.units}
      areas={data.areas}
      initial={game}
      stats={{ plays: gz_sessions?.[0]?.count ?? 0, questions: gz_game_questions?.[0]?.count ?? 0 }}
    />
  );
}
