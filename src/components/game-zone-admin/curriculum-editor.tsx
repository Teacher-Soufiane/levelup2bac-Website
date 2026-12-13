"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { deleteArea, saveArea, saveUnit } from "@/app/[locale]/admin/game-zone/actions";
import { Card, Pill, Spinner, btn, input, useConfirm, useToast } from "./ui";

export type UnitRow = { unit: number; title: string; description: string; is_active: boolean; published: number; byArea: Record<string, number> };
export type AreaRow = { id: string; title: string; description: string; position: number; is_active: boolean; questions: number };

function UnitItem({ u, areas, base }: { u: UnitRow; areas: AreaRow[]; base: string }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [v, setV] = useState({ title: u.title, description: u.description, is_active: u.is_active });
  const [busy, setBusy] = useState(false);
  const dirty = v.title !== u.title || v.description !== u.description || v.is_active !== u.is_active;

  const save = async (next = v) => {
    if (!next.is_active && u.is_active && u.published > 0) {
      const ok = await confirm({
        title: `Switch off Unit ${u.unit}?`,
        body: `Its ${u.published} published questions stay in the bank, but students can no longer start this unit in any game. Adventures already finished keep their XP.`,
        confirm: "Switch off",
      });
      if (!ok) return;
    }
    setBusy(true);
    const r = await saveUnit({ unit: u.unit, ...next });
    setBusy(false);
    if (!r.ok) return toast("error", r.error);
    toast("ok", `Unit ${u.unit} saved.`);
    router.refresh();
  };

  return (
    <li className={`rounded-2xl border bg-white p-4 ${v.is_active ? "border-navy-100" : "border-dashed border-navy-100 bg-navy-50/50"}`}>
      <div className="flex flex-wrap items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy-900 font-display text-lg font-semibold text-gold-400">{u.unit}</span>
        <div className="grid min-w-0 flex-1 gap-2">
          <input className={`${input} font-semibold`} value={v.title} maxLength={80} aria-label={`Unit ${u.unit} title`} onChange={(e) => setV({ ...v, title: e.target.value })} />
          <input
            className={`${input} py-2 text-xs`}
            value={v.description}
            maxLength={500}
            placeholder="Short description (optional)"
            aria-label={`Unit ${u.unit} description`}
            onChange={(e) => setV({ ...v, description: e.target.value })}
          />
          <div className="flex flex-wrap gap-1.5">
            {areas.map((a) => (
              <Link key={a.id} href={`${base}/questions?unit=${u.unit}&area=${a.id}`}>
                <Pill tone={u.byArea[a.id] ? "cobalt" : "navy"}>
                  {a.title} {u.byArea[a.id] ?? 0}
                </Pill>
              </Link>
            ))}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <label className="flex items-center gap-2 text-sm font-semibold text-navy-900">
            <input
              type="checkbox"
              className="accent-[#2f5bea]"
              checked={v.is_active}
              onChange={(e) => {
                const next = { ...v, is_active: e.target.checked };
                setV(next);
                void save(next);
              }}
            />
            {v.is_active ? "On" : "Off"}
          </label>
          <Link href={`${base}/questions?unit=${u.unit}`} className="text-xs font-semibold text-[#2449c4] hover:underline">
            {u.published} published →
          </Link>
          {dirty && (
            <button type="button" className={btn.primary} disabled={busy} onClick={() => save()}>
              {busy && <Spinner />} Save
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

function AreaItem({ a, isNew, onDone }: { a: AreaRow; isNew?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [v, setV] = useState(a);
  const [busy, setBusy] = useState<string | null>(null);
  const dirty = isNew || v.title !== a.title || v.description !== a.description || v.position !== a.position || v.is_active !== a.is_active;

  const save = async () => {
    setBusy("save");
    const r = await saveArea(v, Boolean(isNew));
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", isNew ? "Skill added." : "Skill saved.");
    onDone?.();
    router.refresh();
  };
  const remove = async () => {
    if (!(await confirm({ title: `Delete the skill “${a.title}”?`, body: a.questions ? `It is used by ${a.questions} question(s), so it cannot be deleted. Switch it off instead.` : "This cannot be undone.", confirm: a.questions ? "OK" : "Delete", danger: !a.questions })) || a.questions) return;
    setBusy("del");
    const r = await deleteArea(a.id);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", "Skill deleted.");
    router.refresh();
  };

  return (
    <li className="grid gap-2 rounded-2xl border border-navy-100 bg-white p-4 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-start">
      <div>
        {isNew ? (
          <input className={`${input} font-mono text-xs`} value={v.id} placeholder="id" aria-label="Skill ID" maxLength={30} onChange={(e) => setV({ ...v, id: e.target.value.toLowerCase().replace(/[^a-z_]/g, "") })} />
        ) : (
          <span className="font-mono text-xs text-muted">{a.id}</span>
        )}
        {!isNew && <p className="mt-1 text-xs text-muted">{a.questions} questions</p>}
      </div>
      <div className="grid gap-2">
        <input className={`${input} font-semibold`} value={v.title} placeholder="Name, e.g. Listening" aria-label="Skill name" maxLength={60} onChange={(e) => setV({ ...v, title: e.target.value })} />
        <input className={`${input} py-2 text-xs`} value={v.description} placeholder="Description (optional)" aria-label="Skill description" maxLength={500} onChange={(e) => setV({ ...v, description: e.target.value })} />
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        <label className="flex items-center gap-2 text-xs text-muted">
          Order
          <input type="number" min={0} max={100} className={`${input} w-16 py-1.5`} value={v.position} onChange={(e) => setV({ ...v, position: Number(e.target.value) })} />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold text-navy-900">
          <input type="checkbox" className="accent-[#2f5bea]" checked={v.is_active} onChange={(e) => setV({ ...v, is_active: e.target.checked })} />
          {v.is_active ? "On" : "Off"}
        </label>
        <div className="flex gap-1">
          {dirty && (
            <button type="button" className={btn.primary} disabled={busy !== null} onClick={save}>
              {busy === "save" && <Spinner />} {isNew ? "Add" : "Save"}
            </button>
          )}
          {isNew ? (
            <button type="button" className={btn.ghost} onClick={onDone}>
              Cancel
            </button>
          ) : (
            <button type="button" className={`${btn.ghost} text-crimson-700`} aria-label={`Delete ${a.title}`} disabled={busy !== null} onClick={remove}>
              {busy === "del" ? <Spinner /> : "🗑"}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

export function CurriculumEditor({ units, areas, base }: { units: UnitRow[]; areas: AreaRow[]; base: string }) {
  const [adding, setAdding] = useState(false);
  return (
    <div className="grid gap-6 2xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section>
        <h3 className="mb-3 font-semibold text-navy-900">Units (Ticket 2)</h3>
        <ul className="grid gap-3">
          {units.map((u) => (
            <UnitItem key={`${u.unit}-${u.title}-${u.is_active}`} u={u} areas={areas} base={base} />
          ))}
        </ul>
      </section>
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-semibold text-navy-900">Skills</h3>
          {!adding && (
            <button type="button" className={btn.secondary} onClick={() => setAdding(true)}>
              + Add a skill
            </button>
          )}
        </div>
        <Card className="mb-3 bg-navy-50/50 p-4 text-sm text-muted">
          Each question and game belongs to one skill. Switching a skill off hides it from the editor lists; its questions keep working.
        </Card>
        <ul className="grid gap-3">
          {adding && (
            <AreaItem isNew a={{ id: "", title: "", description: "", position: areas.length + 1, is_active: true, questions: 0 }} onDone={() => setAdding(false)} />
          )}
          {areas.map((a) => (
            <AreaItem key={`${a.id}-${a.title}-${a.position}-${a.is_active}`} a={a} />
          ))}
        </ul>
      </section>
    </div>
  );
}
