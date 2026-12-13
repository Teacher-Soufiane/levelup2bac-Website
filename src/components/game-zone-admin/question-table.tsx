"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { bulkEditQuestions, deleteQuestion, duplicateQuestion, exportBank, loadQuestion, setQuestionStatus, type BulkEdit } from "@/app/[locale]/admin/game-zone/actions";
import { formToRow, toCsv } from "@/lib/game-zone/csv";
import type { EditorData } from "./question-editor";
import { LEVEL_LABEL, QTYPE_INFO, questionTitle, type BankRow, type QStatus, type QuestionForm } from "@/lib/game-zone/admin";
import { QuestionPreview } from "./preview";
import { EmptyState, Pill, Spinner, StatusPill, btn, useConfirm, useToast } from "./ui";

type Row = BankRow & { noExplanation: boolean; placements: { game: string; stage: number }[] };
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

export function QuestionTable({
  rows,
  base,
  total,
  filtered,
  gameTitle,
  editor,
  params,
}: {
  rows: Row[];
  base: string;
  total: number;
  filtered: boolean;
  gameTitle: Record<string, string>;
  editor: EditorData;
  /** The filters in the address bar, for the CSV export. */
  params: Record<string, string>;
}) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ form: QuestionForm } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const ids = rows.map((r) => r.id);
  const visiblePicked = ids.filter((i) => picked.has(i));
  const allPicked = rows.length > 0 && visiblePicked.length === rows.length;

  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const bulk = async (status: QStatus) => {
    const list = visiblePicked;
    if (status === "archived" && !(await confirm({ title: `Archive ${list.length} question${list.length === 1 ? "" : "s"}?`, body: "Archived questions leave the games. You can publish them again later.", confirm: "Archive" }))) return;
    setBusy(`bulk-${status}`);
    const r = await setQuestionStatus(list, status);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    const { changed, refused } = r.data;
    toast("ok", `${changed} question${changed === 1 ? "" : "s"} ${status === "published" ? "published" : status === "draft" ? "moved to drafts" : "archived"}.`);
    if (refused.length) toast("error", `${refused.length} not published: ${refused.slice(0, 3).map((x) => `${x.id} (${x.reason})`).join(", ")}${refused.length > 3 ? "…" : ""}`);
    setPicked(new Set());
    router.refresh();
  };

  const [editing, setEditing] = useState(false);
  const [edit, setEdit] = useState<{ unit: string; area: string; difficulty: string; add: string; drop: string }>({ unit: "", area: "", difficulty: "", add: "", drop: "" });
  const stageOf = (v: string) => (v ? { game: v.split(":")[0], stage: Number(v.split(":")[1]) } : undefined);
  const applyEdit = async () => {
    const change: BulkEdit = {
      ...(edit.unit ? { unit: Number(edit.unit) } : {}),
      ...(edit.area ? { area: edit.area } : {}),
      ...(edit.difficulty ? { difficulty: edit.difficulty } : {}),
      ...(edit.add ? { addStage: stageOf(edit.add) } : {}),
      ...(edit.drop ? { removeStage: stageOf(edit.drop) } : {}),
    };
    if (!Object.keys(change).length) return toast("error", "Choose at least one thing to change.");
    const list = visiblePicked;
    if (!(await confirm({ title: `Change ${list.length} question${list.length === 1 ? "" : "s"}?`, body: "Each question is checked like in the editor. Questions that cannot take the change are left as they are and listed.", confirm: "Apply" }))) return;
    setBusy("edit");
    const r = await bulkEditQuestions(list, change);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    toast("ok", `${r.data.changed} question${r.data.changed === 1 ? "" : "s"} changed.`);
    if (r.data.refused.length) toast("error", `${r.data.refused.length} not changed: ${r.data.refused.slice(0, 2).map((x) => `${x.id} (${x.reason})`).join(", ")}${r.data.refused.length > 2 ? "…" : ""}`);
    setEditing(false);
    setEdit({ unit: "", area: "", difficulty: "", add: "", drop: "" });
    setPicked(new Set());
    router.refresh();
  };
  const exportCsv = async () => {
    setBusy("export");
    const r = await exportBank(params);
    setBusy(null);
    if (!r.ok) return toast("error", r.error);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toCsv(r.data.map(formToRow))], { type: "text/csv;charset=utf-8" }));
    a.download = `question-bank-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("ok", `${r.data.length} question${r.data.length === 1 ? "" : "s"} exported.`);
  };

  const remove = async (r: Row) => {
    const ok = await confirm({
      title: "Delete this question?",
      body: (
        <>
          <span className="block font-medium text-navy-900">“{questionTitle(r).slice(0, 120)}”</span>
          <span className="mt-2 block">It is removed from the bank and every stage. This cannot be undone. If students have answered it, you will be asked to archive it instead.</span>
        </>
      ),
      confirm: "Delete",
      danger: true,
    });
    if (!ok) return;
    setBusy(`del-${r.id}`);
    const res = await deleteQuestion(r.id);
    setBusy(null);
    if (!res.ok) return toast("error", res.error);
    toast("ok", "Question deleted.");
    router.refresh();
  };

  const duplicate = async (r: Row) => {
    setBusy(`dup-${r.id}`);
    const res = await duplicateQuestion(r.id);
    setBusy(null);
    if (!res.ok) return toast("error", res.error);
    toast("ok", "Copy created as a draft.");
    router.push(`${base}/questions/${res.data}`);
  };

  const openPreview = async (r: Row) => {
    setBusy(`pre-${r.id}`);
    const res = await loadQuestion(r.id);
    setBusy(null);
    if (!res.ok) return toast("error", res.error);
    setPreview({ form: res.data });
    dialog.current?.showModal();
  };

  if (rows.length === 0)
    return filtered ? (
      <EmptyState icon="🔎" title="No question matches these filters">
        Try other filters, or clear them.
      </EmptyState>
    ) : (
      <EmptyState
        icon="❓"
        title="The bank is empty"
        action={
          <Link href={`${base}/questions/new`} className={btn.primary}>
            + Write the first question
          </Link>
        }
      >
        Write questions one by one, or import many at once from a CSV file.
      </EmptyState>
    );

  return (
    <>
      <div className="mb-2 flex min-h-10 flex-wrap items-center gap-2 text-sm">
        {visiblePicked.length > 0 ? (
          <>
            <span className="font-semibold text-navy-900">{visiblePicked.length} selected</span>
            <button type="button" className={btn.ghost} disabled={busy !== null} onClick={() => bulk("published")}>
              {busy === "bulk-published" ? <Spinner /> : "✓"} Publish
            </button>
            <button type="button" className={btn.ghost} disabled={busy !== null} onClick={() => bulk("draft")}>
              {busy === "bulk-draft" ? <Spinner /> : "✎"} Move to drafts
            </button>
            <button type="button" className={btn.ghost} disabled={busy !== null} onClick={() => bulk("archived")}>
              {busy === "bulk-archived" ? <Spinner /> : "🗄"} Archive
            </button>
            <button type="button" className={btn.ghost} disabled={busy !== null} aria-expanded={editing} onClick={() => setEditing((e) => !e)}>
              ⚙ Edit…
            </button>
            <button type="button" className="text-muted hover:underline" onClick={() => setPicked(new Set())}>
              Clear selection
            </button>
          </>
        ) : (
          <span className="text-muted">
            {total} question{total === 1 ? "" : "s"}. Tick questions to publish, archive or edit several at once.
          </span>
        )}
        {visiblePicked.length === 0 && (
          <button type="button" className={`${btn.ghost} ml-auto`} disabled={busy !== null} onClick={exportCsv}>
            {busy === "export" ? <Spinner /> : "⬇"} Export {total} as CSV
          </button>
        )}
      </div>

      {editing && visiblePicked.length > 0 && (
        <div className="mb-3 grid gap-3 rounded-2xl border border-navy-100 bg-white p-4 text-sm sm:grid-cols-3 lg:grid-cols-6">
          <p className="font-semibold text-navy-900 sm:col-span-3 lg:col-span-6">Change the {visiblePicked.length} selected questions · leave a box empty to keep it as it is</p>
          <EditSelect label="Unit" value={edit.unit} onChange={(v) => setEdit((e) => ({ ...e, unit: v }))} options={editor.units.map((u) => [String(u.unit), `Unit ${u.unit} · ${u.title}`])} />
          <EditSelect label="Skill" value={edit.area} onChange={(v) => setEdit((e) => ({ ...e, area: v }))} options={editor.areas.filter((a) => a.is_active !== false).map((a) => [a.id, a.title])} />
          <EditSelect label="Difficulty" value={edit.difficulty} onChange={(v) => setEdit((e) => ({ ...e, difficulty: v }))} options={[["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]]} />
          <EditSelect label="Add to stage" value={edit.add} onChange={(v) => setEdit((e) => ({ ...e, add: v }))} options={editor.stages.map((st) => [`${st.game_id}:${st.stage}`, `${st.game_title} · ${st.stage}. ${st.title}`])} />
          <EditSelect label="Remove from stage" value={edit.drop} onChange={(v) => setEdit((e) => ({ ...e, drop: v }))} options={editor.stages.map((st) => [`${st.game_id}:${st.stage}`, `${st.game_title} · ${st.stage}. ${st.title}`])} />
          <div className="flex items-end gap-2">
            <button type="button" className={btn.primary} disabled={busy !== null} onClick={applyEdit}>
              {busy === "edit" ? <Spinner /> : null} Apply
            </button>
            <button type="button" className={btn.ghost} onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[52rem] text-sm">
            <thead>
              <tr className="bg-navy-50/70 text-left text-xs font-semibold text-muted">
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    className="accent-[#2f5bea]"
                    checked={allPicked}
                    onChange={() => setPicked(allPicked ? new Set() : new Set(ids))}
                  />
                </th>
                <th className="px-2 py-3">Question</th>
                <th className="px-2 py-3">Type</th>
                <th className="px-2 py-3">Unit</th>
                <th className="px-2 py-3">Level</th>
                <th className="px-2 py-3">Used in</th>
                <th className="px-2 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const info = QTYPE_INFO[r.qtype];
                return (
                  <tr key={r.id} className={`border-t border-navy-100/70 align-top transition hover:bg-navy-50/40 ${picked.has(r.id) ? "bg-[#eef2ff]/60" : ""}`}>
                    <td className="px-4 py-3">
                      <input type="checkbox" aria-label={`Select ${r.id}`} className="accent-[#2f5bea]" checked={picked.has(r.id)} onChange={() => toggle(r.id)} />
                    </td>
                    <td className="max-w-md px-2 py-3">
                      <Link href={`${base}/questions/${r.id}`} className="line-clamp-2 font-medium text-navy-900 hover:text-[#2449c4] hover:underline" dir="ltr">
                        {questionTitle(r) || <span className="text-muted italic">(no text)</span>}
                      </Link>
                      <span className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-muted">
                        <span className="font-mono">{r.id}</span>
                        <span>· {date.format(new Date(r.updated_at))}</span>
                        {r.is_sample && <span>· sample</span>}
                        {r.noExplanation && <span className="font-semibold text-amber-800">· no explanation</span>}
                      </span>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap">
                      <span aria-hidden className="me-1">
                        {info.icon}
                      </span>
                      {info.label}
                    </td>
                    <td className="px-2 py-3 tabular-nums">{r.unit}</td>
                    <td className="px-2 py-3">{LEVEL_LABEL[r.difficulty]}</td>
                    <td className="px-2 py-3">
                      {r.placements.length === 0 ? (
                        <span className="text-xs text-muted">Not in a game</span>
                      ) : (
                        <span className="flex flex-wrap gap-1">
                          {r.placements.map((p) => (
                            <Pill key={`${p.game}-${p.stage}`} tone="cobalt">
                              {(gameTitle[p.game] ?? p.game).replace(/^The /, "")} · S{p.stage}
                            </Pill>
                          ))}
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-3">
                      <StatusPill status={r.status} />
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      <button type="button" className={btn.ghost} title="Preview" aria-label={`Preview ${r.id}`} disabled={busy !== null} onClick={() => openPreview(r)}>
                        {busy === `pre-${r.id}` ? <Spinner /> : "👁"}
                      </button>
                      <Link href={`${base}/questions/${r.id}`} className={btn.ghost} title="Edit" aria-label={`Edit ${r.id}`}>
                        ✎
                      </Link>
                      <button type="button" className={btn.ghost} title="Duplicate" aria-label={`Duplicate ${r.id}`} disabled={busy !== null} onClick={() => duplicate(r)}>
                        {busy === `dup-${r.id}` ? <Spinner /> : "⧉"}
                      </button>
                      <button type="button" className={`${btn.ghost} text-crimson-700`} title="Delete" aria-label={`Delete ${r.id}`} disabled={busy !== null} onClick={() => remove(r)}>
                        {busy === `del-${r.id}` ? <Spinner /> : "🗑"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <dialog
        ref={dialog}
        onClose={() => setPreview(null)}
        className="m-auto w-[min(44rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-0 shadow-2xl backdrop:bg-navy-950/60"
      >
        <div className="flex items-center justify-between bg-navy-950 px-4 py-2.5 text-sm text-white">
          <span className="font-semibold">Student preview {preview && <span className="font-mono text-xs text-white/60">· {preview.form.id}</span>}</span>
          <div className="flex items-center gap-2">
            {preview?.form.id && (
              <Link href={`${base}/questions/${preview.form.id}`} className="rounded-lg bg-white/10 px-3 py-1 font-semibold hover:bg-white/20">
                Edit
              </Link>
            )}
            <button type="button" className="rounded-lg px-2 py-1 hover:bg-white/10" aria-label="Close" onClick={() => dialog.current?.close()}>
              ✕
            </button>
          </div>
        </div>
        {preview && (
          // Focus goes here (not to a header button) so Enter checks the answer.
          <div tabIndex={-1} autoFocus className="gz-preview max-h-[75dvh] overflow-y-auto outline-none">
            <QuestionPreview form={preview.form} />
          </div>
        )}
      </dialog>
    </>
  );
}

function EditSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <label className="grid gap-1">
      <span className="text-xs font-semibold text-navy-900">{label}</span>
      <select className="rounded-lg border border-navy-100 bg-white px-2 py-1.5 text-sm" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">— no change —</option>
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
