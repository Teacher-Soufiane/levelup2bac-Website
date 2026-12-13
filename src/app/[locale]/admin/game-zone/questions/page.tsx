import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, filterBank, readBankFilter, type BankRow } from "@/lib/game-zone/admin";
import { loadEditorData } from "@/lib/game-zone/admin-server";
import { BankFilters } from "@/components/game-zone-admin/bank-filters";
import { QuestionTable } from "@/components/game-zone-admin/question-table";
import { ErrorBox, PageHead } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

const PAGE_SIZE = 25;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function QuestionBankPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/questions">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const base = `/${locale}/admin/game-zone`;

  const filter = readBankFilter(sp);
  const { q, unit, type, difficulty, status, area, game, stage, missing, sort } = filter;
  const page = Math.max(1, Math.min(1000, Number(one(sp.page)) || 1));

  const supabase = await createClient();
  const placed = game || stage ? "gz_game_questions!inner(game_id, stage)" : "gz_game_questions(game_id, stage)";
  let query = supabase
    .from("gz_questions")
    .select(`id, unit, qtype, skill, area, difficulty, status, prompt, payload, updated_at, is_sample, explanation, ${placed}`, { count: "exact" })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  query = sort === "unit" ? query.order("unit").order("qtype").order("id") : query.order("updated_at", { ascending: false }).order("id");
  query = filterBank(query, filter);

  const [{ data, count, error }, editor] = await Promise.all([query, loadEditorData()]);
  if (error) return <ErrorBox>{adminMessage(error.message)}</ErrorBox>;
  type Row = BankRow & { explanation: string; gz_game_questions: { game_id: string; stage: number }[] };
  const rows = (data ?? []) as unknown as Row[];
  const total = count ?? rows.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || unit || type || difficulty || area || status || game || stage || missing);
  const href = (n: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && v && k !== "page") u.set(k, v);
    if (n > 1) u.set("page", String(n));
    const s = u.toString();
    return `${base}/questions${s ? `?${s}` : ""}`;
  };
  const gameTitle = Object.fromEntries(editor.games.map((g) => [g.id, g.title]));

  return (
    <>
      <PageHead
        title="Question Bank"
        lead="Every question of the Game Zone. One question can be used in several games."
        actions={
          <>
            <Link href={`${base}/questions/new${unit ? `?unit=${unit}` : ""}`} className={btn.primary}>
              + New question
            </Link>
            <Link href={`${base}/questions/bulk`} className={btn.yellow}>
              ⚡ Bulk creator
            </Link>
            <Link href={`${base}/import`} className={btn.secondary}>
              Import / Export
            </Link>
          </>
        }
      />
      <BankFilters units={editor.units} areas={editor.areas} games={editor.games} />
      <QuestionTable
        base={base}
        total={total}
        filtered={filtered}
        gameTitle={gameTitle}
        editor={editor}
        params={Object.fromEntries(Object.entries(sp).filter((e): e is [string, string] => typeof e[1] === "string" && e[0] !== "page"))}
        rows={rows.map((r) => ({
          ...r,
          noExplanation: !r.explanation,
          placements: (r.gz_game_questions ?? []).map((p) => ({ game: p.game_id, stage: p.stage })),
        }))}
      />
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
          {page > 1 && (
            <Link href={href(page - 1)} className={btn.secondary}>
              ← Previous
            </Link>
          )}
          <span className="px-3 text-muted">
            Page {page} of {pages} · {total} questions
          </span>
          {page < pages && (
            <Link href={href(page + 1)} className={btn.secondary}>
              Next →
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
