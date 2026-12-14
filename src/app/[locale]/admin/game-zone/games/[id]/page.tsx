import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { gameCounts, loadEditorData } from "@/lib/game-zone/admin-server";
import type { GameInput } from "../../actions";
import { GameForm } from "@/components/game-zone-admin/game-form";

export default async function EditGamePage({ params }: PageProps<"/[locale]/admin/game-zone/games/[id]">) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^[a-z0-9-]{2,40}$/.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: g }, data] = await Promise.all([
    supabase
      .from("gz_games")
      .select("id, title, description, instructions, thumbnail_path, category, category_only, difficulty, units, position, is_published, is_active")
      .eq("id", id)
      .maybeSingle(),
    loadEditorData(),
  ]);
  if (!g) notFound();
  const game = g as unknown as GameInput;
  const counts = (await gameCounts([id]))[id];
  return (
    <GameForm
      key={id}
      isNew={false}
      base={`/${locale}/admin/game-zone`}
      locale={locale}
      units={data.units}
      areas={data.areas}
      initial={game}
      stats={counts}
    />
  );
}
