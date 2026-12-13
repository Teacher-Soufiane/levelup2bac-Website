import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, isQType, LEVELS, STATUSES, type BankRow } from "@/lib/game-zone/admin";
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

  // Every filter is checked against a fixed list; the search text is stripped of
  // characters that mean something in PostgREST filters.
  const q = one(sp.q).replace(/[,()%*\\:"]/g, " ").trim().slice(0, 80);
  const unit = Number(one(sp.unit)) || 0;
  const type = isQType(one(sp.type)) ? one(sp.type) : "";
  const difficulty = (LEVELS as readonly string[]).includes(one(sp.difficulty)) ? one(sp.difficulty) : "";
  const status = (STATUSES as readonly string[]).includes(one(sp.status)) || one(sp.status) === "all" ? one(sp.status) : "";
  const area = /^[a-z_]{2,30}$/.test(one(sp.area)) ? one(sp.area) : "";
  const game = /^[a-z0-9-]{2,60}$/.test(one(sp.game)) ? one(sp.game) : "";
  const stage = Number(one(sp.stage)) || 0;
  const missing = one(sp.missing) === "explanation";
  const sort = one(sp.sort) === "unit" ? "unit" : "updated";
  const page = Math.max(1, Math.min(1000, Number(one(sp.page)) || 1));

  const supabase = await createClient();
  const placed = game || stage ? "gz_game_questions!inner(game_id, stage)" : "gz_game_questions(game_id, stage)";
  let query = supabase
    .from("gz_questions")
    .select(`id, unit, qtype, skill, area, difficulty, status, prompt, payload, updated_at, is_sample, explanation, ${placed}`, { count: "exact" })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  query = sort === "unit" ? query.order("unit").order("qtype").order("id") : query.order("updated_at", { ascending: false }).order("id");
  if (unit >= 1 && unit <= 10) query = query.eq("unit", unit);
  if (type) query = query.eq("qtype", type);
  if (difficulty) query = query.eq("difficulty", difficulty);
  if (area) query = query.eq("area", area);
  if (status && status !== "all") query = query.eq("status", status);
  else if (!status) query = query.neq("status", "archived");
  if (missing) query = query.eq("explanation", "");
  if (game) query = query.eq("gz_game_questions.game_id", game);
  if (stage >= 1 && stage <= 5) query = query.eq("gz_game_questions.stage", stage);
  if (q) query = query.or(`prompt.ilike.%${q}%,id.ilike.%${q}%,payload->>clue.ilike.%${q}%,explanation.ilike.%${q}%`);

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
