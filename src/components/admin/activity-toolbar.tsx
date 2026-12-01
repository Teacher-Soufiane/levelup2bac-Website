"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import {
  copyItem,
  deleteLesson,
  duplicateLessonBelow,
  move,
  moveLessonTo,
  pasteLessonBelow,
  placeLesson,
  splitUnitAfter,
  type AdminFormState,
} from "@/app/[locale]/admin/actions";
import { inputClass, primaryBtn } from "./controls";

export type ToolbarLabels = Dictionary["adminCourses"]["tb"] & { moveUp: string; moveDown: string; unitTitle: string };

/* Events that open the shared dialogs (one set per page, not one per row). */
const ADD_EVENT = "lu:add-activity";
const MOVE_EVENT = "lu:move-activity";
const SPLIT_EVENT = "lu:split-unit";
export type AddActivityDetail = { unitId: string; afterId: string };

const ICONS: Record<string, ReactNode> = {
  drag: (
    <>
      <path d="M12 3v18M3 12h18" />
      <path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
    </>
  ),
  settings: (
    <>
      <path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" />
      <circle cx="16" cy="6" r="2" />
      <circle cx="10" cy="12" r="2" />
      <circle cx="18" cy="18" r="2" />
    </>
  ),
  preview: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  add: <path d="M12 5v14M5 12h14" />,
  moveTo: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </>
  ),
  paste: (
    <>
      <path d="M9 4h6v3H9z" />
      <path d="M15 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" />
      <path d="M12 11v6M9 14l3 3 3-3" />
    </>
  ),
  duplicate: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M4 16V6a2 2 0 0 1 2-2h10M14 11v6M11 14h6" />
    </>
  ),
  newUnit: (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1.5" />
      <path d="M4 15h16M12 13v8M9 18l3 3 3-3" />
    </>
  ),
  up: <path d="m6 15 6-6 6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  delete: (
    <>
      <path d="M4 7h16M10 11v6M14 11v6M9 7V4h6v3" />
      <path d="M6 7l1 13h10l1-13" />
    </>
  ),
  more: (
    <>
      <circle cx="5" cy="12" r="1.2" />
      <circle cx="12" cy="12" r="1.2" />
      <circle cx="19" cy="12" r="1.2" />
    </>
  ),
};

function Icon({ name, className = "h-4 w-4" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

const tool =
  "tip inline-flex h-8 w-8 items-center justify-center rounded-lg text-navy-800 transition hover:bg-navy-800 hover:text-white focus-visible:bg-navy-800 focus-visible:text-white disabled:opacity-40";
const pill =
  "tip inline-flex h-8 items-center rounded-lg bg-navy-800 px-3 text-xs font-semibold text-white transition hover:bg-navy-900";

/** A toolbar button that submits its form and dims while the action runs. */
function SubmitTool({ label, icon, className = tool, onClick }: { label: string; icon: keyof typeof ICONS; className?: string; onClick?: (e: React.MouseEvent) => void }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`${className} ${pending ? "animate-pulse opacity-50" : ""}`} data-tip={label} aria-label={label} disabled={pending} onClick={onClick}>
      <Icon name={icon} />
    </button>
  );
}

/** A menu row (phone menu) that submits its form. */
function SubmitItem({ label, icon, danger, onClick }: { label: string; icon: keyof typeof ICONS; danger?: boolean; onClick?: (e: React.MouseEvent) => void }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} onClick={onClick} className={`${menuItem} ${danger ? "text-crimson-700" : ""} ${pending ? "opacity-50" : ""}`}>
      <Icon name={icon} />
      {label}
    </button>
  );
}

const menuItem = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start text-sm font-medium text-navy-900 hover:bg-paper";

function Hidden({ locale, id }: { locale: string; id: string }) {
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={id} />
    </>
  );
}

function confirmDelete(message: string) {
  return (e: React.MouseEvent) => {
    if (!window.confirm(message)) e.preventDefault();
  };
}

/** The four-arrow handle at the start of a row; the row itself is dragged (see ActivityDnd). */
export function DragHandle({ label }: { label: string }) {
  return (
    <span
      data-drag-handle
      data-tip={label}
      aria-hidden
      className="tip hidden h-7 w-7 shrink-0 cursor-grab items-center justify-center rounded-md bg-navy-900 text-white opacity-0 transition group-hover/row:opacity-100 active:cursor-grabbing pointer-fine:inline-flex"
    >
      <Icon name="drag" className="h-4 w-4" />
    </span>
  );
}

type RowProps = {
  locale: string;
  lessonId: string;
  unitId: string;
  title: string;
  isFirst: boolean;
  isLast: boolean;
  canPaste: boolean;
  labels: ToolbarLabels;
};

/**
 * Quick actions for one activity in the course outline. With a mouse they
 * appear when the pointer is on the row; on a phone or tablet they sit in a
 * tap menu behind the "⋯" button.
 */
export function ActivityToolbar(props: RowProps) {
  const { locale, lessonId, unitId, title, isFirst, isLast, canPaste, labels } = props;
  const addBelow = () => window.dispatchEvent(new CustomEvent<AddActivityDetail>(ADD_EVENT, { detail: { unitId, afterId: lessonId } }));
  const moveTo = () => window.dispatchEvent(new CustomEvent(MOVE_EVENT, { detail: { lessonId, unitId, title } }));
  const newUnit = () => window.dispatchEvent(new CustomEvent(SPLIT_EVENT, { detail: { lessonId } }));

  return (
    <>
      <div className="activity-toolbar hidden items-center gap-1 opacity-0 transition group-hover/row:opacity-100 focus-within:opacity-100 pointer-fine:flex">
        <Link href={`/${locale}/admin/lessons/${lessonId}`} className={pill}>
          {labels.settings}
        </Link>
        <Link href={`/${locale}/lessons/${lessonId}`} target="_blank" className={pill}>
          {labels.preview}
        </Link>
        <button type="button" onClick={addBelow} className={`${tool} tb-add`} data-tip={labels.addBelow} aria-label={labels.addBelow}>
          <Icon name="add" />
        </button>
        <button type="button" onClick={moveTo} className={`${tool} tb-move`} data-tip={labels.moveTo} aria-label={labels.moveTo}>
          <Icon name="moveTo" />
        </button>
        <form action={copyItem} className="tb-copy">
          <Hidden locale={locale} id={lessonId} />
          <input type="hidden" name="type" value="lesson" />
          <SubmitTool label={labels.copy} icon="copy" />
        </form>
        {canPaste && (
          <form action={pasteLessonBelow} className="tb-paste">
            <Hidden locale={locale} id={lessonId} />
            <SubmitTool label={labels.pasteBelow} icon="paste" />
          </form>
        )}
        <form action={duplicateLessonBelow} className="tb-duplicate">
          <Hidden locale={locale} id={lessonId} />
          <SubmitTool label={labels.duplicate} icon="duplicate" />
        </form>
        <button type="button" onClick={newUnit} className={`${tool} tb-new-unit`} data-tip={labels.newUnitBelow} aria-label={labels.newUnitBelow}>
          <Icon name="newUnit" />
        </button>
        <form action={deleteLesson} className="tb-delete">
          <Hidden locale={locale} id={lessonId} />
          <SubmitTool
            label={labels.delete}
            icon="delete"
            className={tool.replace("hover:bg-navy-800", "hover:bg-crimson-700").replace("focus-visible:bg-navy-800", "focus-visible:bg-crimson-700")}
            onClick={confirmDelete(labels.confirmDelete)}
          />
        </form>
        {/* Keyboard reordering (dragging needs a mouse). */}
        {(["up", "down"] as const).map((direction) => (
          <form key={direction} action={move}>
            <Hidden locale={locale} id={lessonId} />
            <input type="hidden" name="table" value="lessons" />
            <input type="hidden" name="direction" value={direction} />
            <button
              className={`${tool} sr-only focus:not-sr-only`}
              disabled={direction === "up" ? isFirst : isLast}
              aria-label={direction === "up" ? labels.moveUp : labels.moveDown}
            >
              <Icon name={direction} />
            </button>
          </form>
        ))}
      </div>
      <PhoneMenu {...props} addBelow={addBelow} moveTo={moveTo} newUnit={newUnit} />
    </>
  );
}

function PhoneMenu({
  locale,
  lessonId,
  isFirst,
  isLast,
  canPaste,
  labels,
  addBelow,
  moveTo,
  newUnit,
}: RowProps & { addBelow: () => void; moveTo: () => void; newUnit: () => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const then = (fn: () => void) => () => {
    setOpen(false);
    fn();
  };

  return (
    <div ref={ref} className="activity-menu relative pointer-fine:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={labels.more}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-navy-800 ring-1 ring-line"
      >
        <Icon name="more" className="h-5 w-5" />
      </button>
      {open && (
        <div role="menu" className="absolute end-0 top-full z-30 mt-1 w-64 rounded-2xl border border-line bg-white p-1.5 shadow-2xl">
          <Link href={`/${locale}/admin/lessons/${lessonId}`} className={menuItem}>
            <Icon name="settings" />
            {labels.settings}
          </Link>
          <Link href={`/${locale}/lessons/${lessonId}`} target="_blank" className={menuItem}>
            <Icon name="preview" />
            {labels.preview}
          </Link>
          <button type="button" onClick={then(addBelow)} className={menuItem}>
            <Icon name="add" />
            {labels.addBelow}
          </button>
          {(["up", "down"] as const).map((direction) =>
            (direction === "up" ? isFirst : isLast) ? null : (
              <form key={direction} action={move}>
                <Hidden locale={locale} id={lessonId} />
                <input type="hidden" name="table" value="lessons" />
                <input type="hidden" name="direction" value={direction} />
                <SubmitItem label={direction === "up" ? labels.moveUp : labels.moveDown} icon={direction} />
              </form>
            ),
          )}
          <button type="button" onClick={then(moveTo)} className={menuItem}>
            <Icon name="moveTo" />
            {labels.moveTo}
          </button>
          <form action={copyItem}>
            <Hidden locale={locale} id={lessonId} />
            <input type="hidden" name="type" value="lesson" />
            <SubmitItem label={labels.copy} icon="copy" />
          </form>
          {canPaste && (
            <form action={pasteLessonBelow}>
              <Hidden locale={locale} id={lessonId} />
              <SubmitItem label={labels.pasteBelow} icon="paste" />
            </form>
          )}
          <form action={duplicateLessonBelow}>
            <Hidden locale={locale} id={lessonId} />
            <SubmitItem label={labels.duplicate} icon="duplicate" />
          </form>
          <button type="button" onClick={then(newUnit)} className={menuItem}>
            <Icon name="newUnit" />
            {labels.newUnitBelow}
          </button>
          <div className="my-1 border-t border-line" />
          <form action={deleteLesson}>
            <Hidden locale={locale} id={lessonId} />
            <SubmitItem label={labels.delete} icon="delete" danger onClick={confirmDelete(labels.confirmDelete)} />
          </form>
        </div>
      )}
    </div>
  );
}

type Destination = { id: string; title: string; units: { id: string; title: string }[] };

/**
 * The page's shared pieces: the "Move to" and "New unit below" dialogs, and
 * drag and drop of activities (within a unit or into another unit).
 */
export function ActivityDialogs({ locale, destinations, labels }: { locale: string; destinations: Destination[]; labels: ToolbarLabels }) {
  const router = useRouter();
  const moveRef = useRef<HTMLDialogElement>(null);
  const splitRef = useRef<HTMLDialogElement>(null);
  const [moving, setMoving] = useState<{ lessonId: string; unitId: string; title: string } | null>(null);
  const [splitting, setSplitting] = useState<string | null>(null);
  const [moveState, moveAction, movePending] = useActionState<AdminFormState, FormData>(moveLessonTo, {});
  const [splitState, splitAction, splitPending] = useActionState<AdminFormState, FormData>(splitUnitAfter, {});

  useEffect(() => {
    const onMove = (e: Event) => {
      setMoving((e as CustomEvent).detail);
      moveRef.current?.showModal();
    };
    const onSplit = (e: Event) => {
      setSplitting((e as CustomEvent).detail.lessonId);
      splitRef.current?.showModal();
    };
    window.addEventListener(MOVE_EVENT, onMove);
    window.addEventListener(SPLIT_EVENT, onSplit);
    return () => {
      window.removeEventListener(MOVE_EVENT, onMove);
      window.removeEventListener(SPLIT_EVENT, onSplit);
    };
  }, []);

  // Close a dialog once its action has saved.
  useEffect(() => {
    if (moveState.saved) moveRef.current?.close();
  }, [moveState]);
  useEffect(() => {
    if (splitState.saved) splitRef.current?.close();
  }, [splitState]);

  // Drag and drop, delegated from the document so the rows stay server-rendered.
  useEffect(() => {
    let dragged: HTMLElement | null = null;
    const rowOf = (el: EventTarget | null) => (el instanceof Element ? el.closest<HTMLElement>("[data-lesson-id]") : null);
    const listOf = (el: EventTarget | null) => (el instanceof Element ? el.closest<HTMLElement>("[data-unit-list]") : null);
    const clear = () => document.querySelectorAll<HTMLElement>("[data-drop]").forEach((x) => delete x.dataset.drop);

    const down = (e: PointerEvent) => {
      const handle = e.target instanceof Element && e.target.closest("[data-drag-handle]");
      const row = handle ? rowOf(handle) : null;
      if (row) row.draggable = true;
    };
    const start = (e: DragEvent) => {
      const row = rowOf(e.target);
      if (!row?.draggable) return;
      dragged = row;
      e.dataTransfer?.setData("text/plain", row.dataset.lessonId ?? "");
      if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
      row.dataset.dragging = "true";
    };
    const over = (e: DragEvent) => {
      const list = listOf(e.target);
      if (!dragged || !list) return;
      e.preventDefault();
      clear();
      const row = rowOf(e.target);
      if (row && row !== dragged) {
        const r = row.getBoundingClientRect();
        row.dataset.drop = e.clientY < r.top + r.height / 2 ? "before" : "after";
      } else if (!row) list.dataset.drop = "end";
    };
    const drop = async (e: DragEvent) => {
      const list = listOf(e.target);
      if (!dragged || !list) return;
      e.preventDefault();
      const row = rowOf(e.target);
      const rows = Array.from(list.querySelectorAll<HTMLElement>("[data-lesson-id]")).filter((x) => x !== dragged);
      let index = rows.length;
      if (row && row !== dragged) index = rows.indexOf(row) + (row.dataset.drop === "after" ? 1 : 0);
      else if (row === dragged) {
        clear();
        return;
      }
      const lessonId = dragged.dataset.lessonId ?? "";
      clear();
      document.body.dataset.saving = "true";
      await placeLesson({ locale, lessonId, unitId: list.dataset.unitList ?? "", index });
      router.refresh();
      delete document.body.dataset.saving;
    };
    const end = () => {
      clear();
      if (dragged) {
        dragged.draggable = false;
        delete dragged.dataset.dragging;
      }
      dragged = null;
    };
    const up = () => {
      if (!dragged) document.querySelectorAll<HTMLElement>("[data-lesson-id][draggable=true]").forEach((x) => (x.draggable = false));
    };

    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    document.addEventListener("dragstart", start);
    document.addEventListener("dragover", over);
    document.addEventListener("drop", drop);
    document.addEventListener("dragend", end);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("dragstart", start);
      document.removeEventListener("dragover", over);
      document.removeEventListener("drop", drop);
      document.removeEventListener("dragend", end);
    };
  }, [locale, router]);

  const dialogClass =
    "m-auto w-[min(32rem,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm";

  return (
    <>
      <dialog ref={moveRef} className={`move-dialog ${dialogClass}`} aria-labelledby="move-title">
        <form action={moveAction} className="space-y-4 p-5" key={moving?.lessonId}>
          <h2 id="move-title" className="font-display text-xl font-semibold text-navy-900">
            {labels.moveTitle}
          </h2>
          <p className="bidi-plain text-sm text-muted">{moving?.title}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="lesson_id" value={moving?.lessonId ?? ""} />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-navy-900">{labels.destination}</span>
            <select name="unit_id" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                …
              </option>
              {destinations.map((s) => (
                <optgroup key={s.id} label={s.title}>
                  {s.units.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.title}
                      {u.id === moving?.unitId ? ` (${labels.currentUnit})` : ""}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
          {moveState.error && (
            <p role="alert" className="form-error text-sm text-crimson-700">
              {moveState.error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button className={primaryBtn} disabled={movePending}>
              {labels.move}
            </button>
            <button type="button" onClick={() => moveRef.current?.close()} className="rounded-full px-4 py-2 text-sm font-medium text-muted hover:text-navy-900">
              {labels.cancel}
            </button>
          </div>
        </form>
      </dialog>

      <dialog ref={splitRef} className={`split-dialog ${dialogClass}`} aria-labelledby="split-title">
        <form action={splitAction} className="space-y-4 p-5" key={splitting ?? ""}>
          <h2 id="split-title" className="font-display text-xl font-semibold text-navy-900">
            {labels.newUnitTitle}
          </h2>
          <p className="text-sm text-muted">{labels.newUnitHelp}</p>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="lesson_id" value={splitting ?? ""} />
          <input name="title" required maxLength={160} aria-label={labels.unitTitle} placeholder={labels.unitTitle} className={inputClass} autoFocus />
          {splitState.error && (
            <p role="alert" className="form-error text-sm text-crimson-700">
              {splitState.error}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button className={primaryBtn} disabled={splitPending}>
              {labels.create}
            </button>
            <button type="button" onClick={() => splitRef.current?.close()} className="rounded-full px-4 py-2 text-sm font-medium text-muted hover:text-navy-900">
              {labels.cancel}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

export { ADD_EVENT };
