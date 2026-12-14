import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { loadEditorData } from "@/lib/game-zone/admin-server";
import { GameForm } from "@/components/game-zone-admin/game-form";

export default async function NewGamePage({ params }: PageProps<"/[locale]/admin/game-zone/games/new">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const data = await loadEditorData();
  return (
    <GameForm
      isNew
      base={`/${locale}/admin/game-zone`}
      locale={locale}
      units={data.units}
      areas={data.areas}
      initial={{
        id: "",
        title: "",
        description: "",
        instructions: "",
        thumbnail_path: null,
        category: "vocabulary",
        category_only: false,
        difficulty: "mixed",
        units: data.units.map((u) => u.unit),
        position: data.games.length + 1,
        is_published: false,
        is_active: true,
      }}
    />
  );
}
