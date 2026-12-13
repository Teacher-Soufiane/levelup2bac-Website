import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { emptyForm, isQType } from "@/lib/game-zone/admin";
import { loadEditorData } from "@/lib/game-zone/admin-server";
import { QuestionEditor } from "@/components/game-zone-admin/question-editor";

export default async function NewQuestionPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/questions/new">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const type = isQType(sp.type) ? sp.type : "multiple_choice";
  const unit = Math.min(10, Math.max(1, Number(sp.unit) || 1));
  const data = await loadEditorData();
  const form = emptyForm(type, unit);
  // Arriving from a stage page: the question goes in that stage.
  const game = typeof sp.game === "string" ? sp.game : null;
  const stage = Number(sp.stage);
  if (game && data.stages.some((s) => s.game_id === game && s.stage === stage)) form.placements = [{ game, stage }];
  return <QuestionEditor initial={form} data={data} base={`/${locale}/admin/game-zone`} />;
}
