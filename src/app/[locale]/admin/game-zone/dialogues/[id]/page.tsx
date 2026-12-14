import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { loadDialogue } from "../../actions";
import { DialogueEditor } from "@/components/game-zone-admin/dialogue-editor";
import { ErrorBox } from "@/components/game-zone-admin/ui";

export default async function EditDialoguePage({ params }: PageProps<"/[locale]/admin/game-zone/dialogues/[id]">) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const supabase = await createClient();
  const [d, topics, units] = await Promise.all([
    loadDialogue(id),
    supabase.from("gz_topics").select("id, title, place, icon").order("position"),
    supabase.from("gz_units").select("unit, title").order("unit"),
  ]);
  if (!d.ok) {
    if (d.error.includes("no longer exists")) notFound();
    return <ErrorBox>{d.error}</ErrorBox>;
  }
  return <DialogueEditor key={d.data.id} initial={d.data} topics={topics.data ?? []} units={units.data ?? []} base={`/${locale}/admin/game-zone`} />;
}
