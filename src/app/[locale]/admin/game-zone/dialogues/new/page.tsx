import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { DialogueEditor, emptyDialogue } from "@/components/game-zone-admin/dialogue-editor";

export default async function NewDialoguePage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/dialogues/new">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const supabase = await createClient();
  const [topics, units] = await Promise.all([
    supabase.from("gz_topics").select("id, title, place, icon").order("position"),
    supabase.from("gz_units").select("unit, title").order("unit"),
  ]);
  const topic = typeof sp.topic === "string" ? sp.topic : "";
  const t = (topics.data ?? []).find((x) => x.id === topic);
  const initial = { ...emptyDialogue(), topic: t?.id ?? "", place: t?.place ?? "", place_icon: t?.icon ?? "📍" };
  return <DialogueEditor initial={initial} topics={topics.data ?? []} units={units.data ?? []} base={`/${locale}/admin/game-zone`} />;
}
