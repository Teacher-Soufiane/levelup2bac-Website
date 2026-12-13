"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteBadge, saveBadge, saveRewardRules, type BadgeInput } from "@/app/[locale]/admin/game-zone/actions";
import { Card, ErrorBox, Pill, Spinner, btn, input, label, useConfirm, useToast } from "./ui";

export type BadgeRow = BadgeInput & { earned: number };

const RULES: { id: string; title: string; help: string; unit: string; min: number; max: number }[] = [
  { id: "correct", title: "Correct answer", help: "For each correct answer.", unit: "XP", min: 0, max: 1000 },
  { id: "speed", title: "Fast answer bonus", help: "Extra for a correct answer given quickly.", unit: "XP", min: 0, max: 1000 },
  { id: "combo", title: "Combo bonus", help: "Extra for several correct answers in a row.", unit: "XP", min: 0, max: 1000 },
  { id: "combo_every", title: "Combo length", help: "How many correct answers in a row make a combo.", unit: "answers", min: 2, max: 20 },
  { id: "stage", title: "Stage completed", help: "When a stage is won (golden key).", unit: "XP", min: 0, max: 1000 },
  { id: "game", title: "Game completed", help: "When the whole adventure is finished.", unit: "XP", min: 0, max: 1000 },
  { id: "fast_easy", title: "“Fast” on Easy", help: "Answering within this time earns the fast bonus.", unit: "seconds", min: 1, max: 120 },
  { id: "fast_medium", title: "“Fast” on Medium", help: "", unit: "seconds", min: 1, max: 120 },
  { id: "fast_hard", title: "“Fast” on Hard", help: "", unit: "seconds", min: 1, max: 120 },
];

const HOW: Record<BadgeInput["rule"], string> = {
  finish_game: "Finish an adventure",
  perfect_game: "Finish an adventure without a mistake",
  finish_hard: "Finish an adventure on Hard",
  xp_total: "Reach a total of XP (achievement)",
  games_finished: "Finish a number of adventures (achievement)",
};

function RulesCard({ game, rules }: { game: string; rules: Record<string, number> }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [v, setV] = useState<Record<string, number>>(rules);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dirty = RULES.some((r) => v[r.id] !== rules[r.id]);
  const save = async () => {
    if (!(await confirm({ title: "Save the new XP values?", body: "They apply to answers given from now on. XP students already earned does not change.", confirm: "Save" }))) return;
    setBusy(true);
    setError(null);
    const r = await saveRewardRules(game, v);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("ok", "XP values saved.");
    router.refresh();
  };
  return (
    <Card className="grid content-start gap-4">
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-navy-900">XP values</h3>
        {dirty && <Pill tone="gold">Unsaved</Pill>}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {RULES.map((r) => (
          <div key={r.id}>
            <label className={label} htmlFor={`rule-${r.id}`}>
              {r.title}
            </label>
            <div className="flex items-center gap-2">
              <input
                id={`rule-${r.id}`}
                type="number"
                min={r.min}
                max={r.max}
                className={`${input} max-w-28`}
                value={Number.isFinite(v[r.id]) ? v[r.id] : ""}
                onChange={(e) => setV({ ...v, [r.id]: e.target.value === "" ? NaN : Number(e.target.value) })}
              />
              <span className="text-sm text-muted">{r.unit}</span>
            </div>
            {r.help && <p className="mt-1 text-xs text-muted">{r.help}</p>}
          </div>
        ))}
      </div>
      <p className="rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-800">Set a bonus to 0 to switch it off. Each XP reward is recorded once per answer, stage or adventure, so it can never be earned twice.</p>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex gap-2">
        <button type="button" className={btn.primary} disabled={busy || !dirty} onClick={save}>
          {busy && <Spinner />} Save XP values
        </button>
        {dirty && (
          <button type="button" className={btn.ghost} onClick={() => setV(rules)}>
            Undo changes
          </button>
        )}
      </div>
    </Card>
  );
}

function BadgeItem({ b, games, isNew, onDone }: { b: BadgeRow; games: { id: string; title: string }[]; isNew?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [v, setV] = useState<BadgeRow>(b);
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState(Boolean(isNew));
  const needs = v.rule === "xp_total" || v.rule === "games_finished";

  const save = async () => {
    setBusy("save");
    const r = await saveBadge(v, Boolean(isNew));
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", isNew ? "Badge created." : "Badge saved.");
    setOpen(false);
    onDone?.();
    router.refresh();
  };
  const remove = async () => {
    const ok = await confirm({
      title: `Delete the badge “${b.title}”?`,
      body: b.earned ? `${b.earned} student(s) have earned it, so it cannot be deleted. Switch it off instead: they keep it.` : "This cannot be undone.",
      confirm: b.earned ? "OK" : "Delete",
      danger: !b.earned,
    });
    if (!ok || b.earned) return;
    setBusy("del");
    const r = await deleteBadge(b.id);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", "Badge deleted.");
    router.refresh();
  };

  return (
    <li className={`rounded-2xl border bg-white p-4 ${v.is_active ? "border-navy-100" : "border-dashed border-navy-100 opacity-80"}`}>
      <div className="flex items-start gap-3">
        <span className="text-3xl" aria-hidden>
          {v.icon || "🏅"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-navy-900">{v.title || "New badge"}</p>
          <p className="text-sm text-muted">{v.description}</p>
          <p className="mt-1 flex flex-wrap gap-1.5 text-xs">
            <Pill tone="cobalt">
              {HOW[v.rule]}
              {needs ? `: ${v.threshold}` : ""}
            </Pill>
            <Pill>{v.game_id ? (games.find((g) => g.id === v.game_id)?.title ?? v.game_id) : "Any game"}</Pill>
            {!v.is_active && <Pill tone="red">Off</Pill>}
            {!isNew && <Pill tone="green">Earned {b.earned}×</Pill>}
          </p>
        </div>
        {!isNew && (
          <div className="flex shrink-0 gap-1">
            <button type="button" className={btn.ghost} aria-expanded={open} onClick={() => setOpen(!open)}>
              ✎ Edit
            </button>
            <button type="button" className={`${btn.ghost} text-crimson-700`} aria-label={`Delete ${b.title}`} disabled={busy !== null} onClick={remove}>
              {busy === "del" ? <Spinner /> : "🗑"}
            </button>
          </div>
        )}
      </div>
      {open && (
        <div className="mt-4 grid gap-3 border-t border-navy-100 pt-4 sm:grid-cols-2">
          {isNew && (
            <div>
              <label className={label} htmlFor={`b-id-${b.id}`}>
                ID
              </label>
              <input
                id={`b-id-${b.id}`}
                className={`${input} font-mono`}
                value={v.id}
                maxLength={40}
                placeholder="e.g. xp_master"
                onChange={(e) => setV({ ...v, id: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") })}
              />
            </div>
          )}
          <div>
            <label className={label} htmlFor={`b-t-${b.id}`}>
              Name
            </label>
            <input id={`b-t-${b.id}`} className={input} value={v.title} maxLength={60} onChange={(e) => setV({ ...v, title: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor={`b-i-${b.id}`}>
              Icon (one emoji)
            </label>
            <input id={`b-i-${b.id}`} className={`${input} max-w-24 text-xl`} value={v.icon} maxLength={8} onChange={(e) => setV({ ...v, icon: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={label} htmlFor={`b-d-${b.id}`}>
              Description
            </label>
            <input id={`b-d-${b.id}`} className={input} value={v.description} maxLength={300} onChange={(e) => setV({ ...v, description: e.target.value })} />
          </div>
          <div>
            <label className={label} htmlFor={`b-r-${b.id}`}>
              How it is earned
            </label>
            <select id={`b-r-${b.id}`} className={input} value={v.rule} onChange={(e) => setV({ ...v, rule: e.target.value as BadgeInput["rule"] })}>
              {Object.entries(HOW).map(([k, t]) => (
                <option key={k} value={k}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          {needs && (
            <div>
              <label className={label} htmlFor={`b-n-${b.id}`}>
                {v.rule === "xp_total" ? "XP needed (all games)" : "Adventures needed (all games)"}
              </label>
              <input id={`b-n-${b.id}`} type="number" min={1} className={`${input} max-w-36`} value={v.threshold} onChange={(e) => setV({ ...v, threshold: Number(e.target.value) })} />
            </div>
          )}
          <div>
            <label className={label} htmlFor={`b-g-${b.id}`}>
              Game
            </label>
            <select id={`b-g-${b.id}`} className={input} value={v.game_id ?? ""} onChange={(e) => setV({ ...v, game_id: e.target.value || null })}>
              <option value="">Any game</option>
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor={`b-p-${b.id}`}>
              Order
            </label>
            <input id={`b-p-${b.id}`} type="number" min={0} className={`${input} max-w-24`} value={v.position} onChange={(e) => setV({ ...v, position: Number(e.target.value) })} />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-navy-900 sm:col-span-2">
            <input type="checkbox" className="accent-[#2f5bea]" checked={v.is_active} onChange={(e) => setV({ ...v, is_active: e.target.checked })} />
            Switched on <span className="font-normal text-muted">(off: no new student earns it; those who have it keep it)</span>
          </label>
          <p className="text-xs text-muted sm:col-span-2">Badges are checked when a student finishes an adventure. A changed rule does not take badges away from anyone.</p>
          <div className="flex gap-2 sm:col-span-2">
            <button type="button" className={btn.primary} disabled={busy !== null} onClick={save}>
              {busy === "save" && <Spinner />} {isNew ? "Create badge" : "Save badge"}
            </button>
            <button
              type="button"
              className={btn.ghost}
              onClick={() => {
                setV(b);
                setOpen(false);
                onDone?.();
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

export function RewardsEditor({
  games,
  game,
  rules,
  badges,
  xpEvents,
  base,
}: {
  games: { id: string; title: string }[];
  game: string | null;
  rules: Record<string, number>;
  badges: BadgeRow[];
  xpEvents: number;
  base: string;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  return (
    <div className="grid gap-6 2xl:grid-cols-2">
      <section className="grid content-start gap-4">
        {games.length > 0 && game && (
          <div>
            <label className={label} htmlFor="rw-game">
              Game
            </label>
            <select id="rw-game" className={`${input} max-w-sm`} value={game} onChange={(e) => router.push(`${base}/rewards?game=${e.target.value}`)}>
              {games.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.title}
                </option>
              ))}
            </select>
          </div>
        )}
        {game ? <RulesCard key={game} game={game} rules={rules} /> : <Card className="text-sm text-muted">Create a game first.</Card>}
        <p className="text-xs text-muted">{xpEvents.toLocaleString("en")} XP rewards recorded so far. That history is never changed from this page.</p>
      </section>
      <section className="grid content-start gap-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-navy-900">Badges and achievements</h3>
          {!adding && (
            <button type="button" className={btn.secondary} onClick={() => setAdding(true)}>
              + New badge
            </button>
          )}
        </div>
        <ul className="grid gap-3">
          {adding && (
            <BadgeItem
              isNew
              games={games}
              onDone={() => setAdding(false)}
              b={{ id: "", title: "", description: "", icon: "🏅", game_id: null, rule: "xp_total", threshold: 1000, position: badges.length + 1, is_active: true, earned: 0 }}
            />
          )}
          {badges.length === 0 && !adding && <li className="rounded-2xl border border-dashed border-navy-100 px-4 py-6 text-center text-sm text-muted">No badge yet.</li>}
          {badges.map((b) => (
            <BadgeItem key={`${b.id}-${b.title}-${b.is_active}-${b.rule}-${b.threshold}`} b={b} games={games} />
          ))}
        </ul>
      </section>
    </div>
  );
}
