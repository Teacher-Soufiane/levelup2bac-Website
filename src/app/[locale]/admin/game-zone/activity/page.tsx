import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage } from "@/lib/game-zone/admin";
import { Card, EmptyState, ErrorBox, PageHead, Pill } from "@/components/game-zone-admin/ui";
import { btn, input, label } from "@/components/game-zone-admin/styles";

const PAGE = 50;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const ENTITIES: Record<string, string> = {
  questions: "Questions",
  games: "Games",
  stages: "Stages",
  game_questions: "Stage questions",
  units: "Units",
  areas: "Skills",
  reward_rules: "XP values",
  badge_defs: "Badges",
};
const ACTION_TONE = { create: "green", update: "cobalt", delete: "red", import: "gold" } as const;

export default async function ActivityPage({ params, searchParams }: PageProps<"/[locale]/admin/game-zone/activity">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const entity = Object.hasOwn(ENTITIES, one(sp.entity)) ? one(sp.entity) : "";
  const action = Object.hasOwn(ACTION_TONE, one(sp.action)) ? one(sp.action) : "";
  const page = Math.max(1, Math.min(1000, Number(one(sp.page)) || 1));
  const supabase = await createClient();
  let q = supabase
    .from("gz_admin_log")
    .select("id, action, entity, entity_id, summary, created_at, profiles(full_name, email)", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE, page * PAGE - 1);
  // Answer-key rows only repeat the question change next to them.
  q = entity ? q.eq("entity", entity) : q.neq("entity", "question_keys");
  if (action) q = q.eq("action", action);
  const { data, count, error } = await q;
  const base = `/${locale}/admin/game-zone`;
  const href = (p: number) => `${base}/activity?${new URLSearchParams({ ...(entity && { entity }), ...(action && { action }), page: String(p) })}`;
  type Row = { id: number; action: keyof typeof ACTION_TONE; entity: string; entity_id: string; summary: string; created_at: string; profiles: { full_name: string | null; email: string | null } | null };
  const rows = (data ?? []) as unknown as Row[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / PAGE));
  const fmt = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Casablanca" });

  return (
    <>
      <PageHead title="Activity Log" lead="Every change made in the Game Admin: who, what and when. The log cannot be edited." />
      <form className="mb-5 flex flex-wrap items-end gap-3" method="get">
        <div>
          <label className={label} htmlFor="al-entity">
            What
          </label>
          <select id="al-entity" name="entity" defaultValue={entity} className={input}>
            <option value="">Everything</option>
            {Object.entries(ENTITIES).map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="al-action">
            Action
          </label>
          <select id="al-action" name="action" defaultValue={action} className={input}>
            <option value="">All actions</option>
            <option value="create">Created</option>
            <option value="update">Changed</option>
            <option value="delete">Deleted</option>
            <option value="import">Imported</option>
          </select>
        </div>
        <button type="submit" className={btn.secondary}>
          Filter
        </button>
        {(entity || action) && (
          <Link href={`${base}/activity`} className={btn.ghost}>
            Clear
          </Link>
        )}
      </form>
      {error ? (
        <ErrorBox>{adminMessage(error.message)}</ErrorBox>
      ) : rows.length === 0 ? (
        <EmptyState icon="🧾" title={entity || action ? "Nothing matches" : "No change yet"}>
          Changes made in the Game Admin will appear here.
        </EmptyState>
      ) : (
        <Card className="p-0">
          <ul className="divide-y divide-navy-100">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-start gap-x-4 gap-y-1 px-5 py-3 text-sm">
                <span className="w-40 shrink-0 text-xs text-muted tabular-nums">{fmt.format(new Date(r.created_at))}</span>
                <span className="flex shrink-0 gap-1.5">
                  <Pill tone={ACTION_TONE[r.action] ?? "navy"}>{r.action}</Pill>
                  <Pill>{ENTITIES[r.entity] ?? r.entity}</Pill>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-navy-900">{r.summary || r.entity_id}</span>
                  {r.entity === "questions" && r.action !== "delete" && r.action !== "import" ? (
                    <Link href={`${base}/questions/${r.entity_id}`} className="ms-2 font-mono text-xs text-[#2449c4] hover:underline">
                      {r.entity_id}
                    </Link>
                  ) : (
                    r.summary && <span className="ms-2 font-mono text-xs text-muted">{r.entity_id}</span>
                  )}
                </span>
                <span className="text-xs text-muted">{r.profiles?.full_name || r.profiles?.email || "System"}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pages">
          {page > 1 ? <Link href={href(page - 1)} className={btn.secondary}>← Newer</Link> : <span />}
          <span className="text-muted">
            Page {page} of {pages} · {count} changes
          </span>
          {page < pages ? <Link href={href(page + 1)} className={btn.secondary}>Older →</Link> : <span />}
        </nav>
      )}
    </>
  );
}
