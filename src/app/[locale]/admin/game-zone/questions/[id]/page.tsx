import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { loadQuestion } from "../../actions";
import { loadEditorData } from "@/lib/game-zone/admin-server";
import { QuestionEditor } from "@/components/game-zone-admin/question-editor";
import { ErrorBox } from "@/components/game-zone-admin/ui";
import { createClient } from "@/lib/supabase/server";

export default async function EditQuestionPage({ params }: PageProps<"/[locale]/admin/game-zone/questions/[id]">) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  // A line of a Talk Town dialogue is edited with its whole conversation.
  const supabase = await createClient();
  const { data: line } = await supabase.from("gz_questions").select("dialogue_id").eq("id", id).maybeSingle();
  if (line?.dialogue_id) redirect(`/${locale}/admin/game-zone/dialogues/${line.dialogue_id}`);
  const [q, data] = await Promise.all([loadQuestion(id), loadEditorData()]);
  if (!q.ok) {
    if (q.error.includes("no longer exists")) notFound();
    return <ErrorBox>{q.error}</ErrorBox>;
  }
  // key: a different question (after duplicate) starts a fresh editor.
  return <QuestionEditor key={q.data.id} initial={q.data} data={data} base={`/${locale}/admin/game-zone`} />;
}
