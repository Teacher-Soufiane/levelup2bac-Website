import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, type QStatus } from "@/lib/game-zone/admin";
import { Card, EmptyState, ErrorBox, PageHead, Pill, StatusPill } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

type Topic = { id: string; title: string; place: string; icon: string };
type Dialogue = { id: string; topic: string; title: string; place: string; place_icon: string; character: string; character_icon: string };
type Line = { id: string; dialogue_id: string; status: QStatus; difficulty: "easy" | "medium" | "hard"; unit: number };

const LEVEL: Record<Line["difficulty"], string> = { easy: "Easy", medium: "Medium", hard: "Hard" };

/** Talk Town: every dialogue, by function. RLS: admins only. */
export default async function DialoguesPage({ params }: PageProps<"/[locale]/admin/game-zone/dialogues">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const base = `/${locale}/admin/game-zone`;
  const supabase = await createClient();
  const [topics, dialogues, lines] = await Promise.all([
    supabase.from("gz_topics").select("id, title, place, icon").order("position"),
    supabase.from("gz_dialogues").select("id, topic, title, place, place_icon, character, character_icon").order("id"),
    supabase.from("gz_questions").select("id, dialogue_id, status, difficulty, unit").not("dialogue_id", "is", null),
  ]);
  const error = topics.error ?? dialogues.error ?? lines.error;
  if (error) {
    return (
      <ErrorBox>
        {error.message.includes("gz_topics") || error.message.includes("gz_dialogues") || error.message.includes("dialogue_id")
          ? "The Talk Town database update has not been run yet."
          : adminMessage(error.message)}
      </ErrorBox>
    );
  }
  const byDialogue = new Map<string, Line[]>();
  for (const l of (lines.data ?? []) as Line[]) byDialogue.set(l.dialogue_id, [...(byDialogue.get(l.dialogue_id) ?? []), l]);
  const all = (dialogues.data ?? []) as Dialogue[];

  return (
    <>
      <PageHead
        title="Dialogues"
        lead="Talk Town conversations. Each line the character says is a question of the bank (Functions skill); the student chooses the right reply. A dialogue is played only when all its lines are published."
        actions={
          <Link href={`${base}/dialogues/new`} className={btn.primary}>
            ＋ New dialogue
          </Link>
        }
      />
      {all.length === 0 && (
        <EmptyState icon="💬" title="No dialogue yet">
          Write the first conversation of Talk Town.
        </EmptyState>
      )}
      <div className="grid gap-5">
        {((topics.data ?? []) as Topic[]).map((t) => {
          const list = all.filter((d) => d.topic === t.id);
          return (
            <Card key={t.id}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-2xl" aria-hidden>
                  {t.icon}
                </span>
                <h3 className="font-semibold text-navy-900">{t.title}</h3>
                <Pill>{t.place}</Pill>
                <Link href={`${base}/dialogues/new?topic=${t.id}`} className={`${btn.ghost} ms-auto`}>
                  ＋ Add
                </Link>
              </div>
              {list.length === 0 ? (
                <p className="mt-2 text-sm text-muted">No dialogue for this function yet.</p>
              ) : (
                <ul className="mt-3 divide-y divide-navy-100">
                  {list.map((d) => {
                    const ls = byDialogue.get(d.id) ?? [];
                    const statuses = [...new Set(ls.map((l) => l.status))];
                    const ready = ls.length > 0 && statuses.length === 1 && statuses[0] === "published";
                    return (
                      <li key={d.id} className="flex flex-wrap items-center gap-3 py-2.5">
                        <span className="text-xl" aria-hidden>
                          {d.place_icon}
                        </span>
                        <Link href={`${base}/dialogues/${d.id}`} className="min-w-0 flex-1 font-semibold text-navy-900 hover:text-[#2f5bea] hover:underline">
                          {d.title}
                          <span className="block text-xs font-normal text-muted">
                            {d.character_icon} {d.character} · {d.place} · {ls.length} lines · Unit {ls[0]?.unit ?? "?"}
                          </span>
                        </Link>
                        {ls[0] && <Pill tone="cobalt">{LEVEL[ls[0].difficulty]}</Pill>}
                        {statuses.length === 1 ? <StatusPill status={statuses[0]} /> : <Pill tone="gold">Mixed</Pill>}
                        {ready ? <Pill tone="green">Playable</Pill> : <Pill tone="red">Not playable</Pill>}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
