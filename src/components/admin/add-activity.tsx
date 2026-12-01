"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { createActivity, createFileActivity, type AdminFormState } from "@/app/[locale]/admin/actions";
import { ACTIVITY_CATEGORIES, kindForFile, type ActivityKind } from "@/lib/activities";
import { ActivityIcon } from "@/components/activity-icon";
import { MAX_UPLOAD_BYTES, uploadMaterial } from "./material-uploader";
import { inputClass, primaryBtn } from "./controls";
import { ADD_EVENT, type AddActivityDetail } from "./activity-toolbar";

type Labels = Dictionary["activities"] & { uploading: string; failed: string; tooBig: string };

/** "Add activity" (type picker) and "Upload file" (one activity per file) for one unit. */
export function AddActivity({ locale, unitId, labels }: { locale: string; unitId: string; labels: Labels }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<ActivityKind | null>(null);
  const [category, setCategory] = useState(ACTIVITY_CATEGORIES[0].id);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [afterId, setAfterId] = useState<string | null>(null);

  // "+" on an activity row opens this unit's picker to add right below that activity.
  useEffect(() => {
    const onAdd = (e: Event) => {
      const d = (e as CustomEvent<AddActivityDetail>).detail;
      if (d.unitId !== unitId) return;
      open(d.afterId);
    };
    window.addEventListener(ADD_EVENT, onAdd);
    return () => window.removeEventListener(ADD_EVENT, onAdd);
  });

  function open(after: string | null = null) {
    setAfterId(after);
    setQuery("");
    setChosen(null);
    dialogRef.current?.showModal();
  }

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setUploadError(null);
    if (files.some((f) => f.size > MAX_UPLOAD_BYTES)) return setUploadError(labels.tooBig);
    setBusy(true);
    try {
      for (const file of files) {
        const title = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
        const created = await createFileActivity({ locale, unitId, title, kind: kindForFile(file.name, file.type) });
        if ("error" in created) throw new Error("create");
        await uploadMaterial(locale, created.id, file);
      }
      router.refresh();
    } catch {
      setUploadError(labels.failed);
    } finally {
      setBusy(false);
    }
  }

  const q = query.trim().toLowerCase();
  const groups = ACTIVITY_CATEGORIES.map((c) => ({
    ...c,
    kinds: c.kinds.filter((k) => !q || `${labels.kinds[k].name} ${labels.kinds[k].desc} ${k}`.toLowerCase().includes(q)),
  })).filter((c) => c.kinds.length > 0);

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" onClick={() => open()} className={`${primaryBtn} add-activity`}>
        + {labels.add}
      </button>
      <span className="text-sm text-muted">·</span>
      <input ref={fileRef} type="file" multiple className="sr-only" id={`unit-upload-${unitId}`} onChange={onFiles} disabled={busy} />
      <label
        htmlFor={`unit-upload-${unitId}`}
        title={labels.uploadHelp}
        className={`unit-upload inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50 ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
          <path d="M10 17a1 1 0 0 1-1-1V7.4L6.7 9.7a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 1 1.4 0l4 4a1 1 0 0 1-1.4 1.4L11 7.4V16a1 1 0 0 1-1 1ZM4 3a1 1 0 0 1 0-2h12a1 1 0 1 1 0 2H4Z" />
        </svg>
        {busy ? labels.uploading : labels.upload}
      </label>
      {uploadError && (
        <p role="alert" className="form-error basis-full text-sm text-crimson-700">
          {uploadError}
        </p>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby={`picker-title-${unitId}`}
        className="activity-picker m-auto w-[min(56rem,calc(100vw-2rem))] overflow-hidden rounded-[var(--radius-card)] border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
      >
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4">
          <h2 id={`picker-title-${unitId}`} className="font-display text-xl font-semibold text-navy-900">
            {chosen ? labels.kinds[chosen].name : labels.pickerTitle}
          </h2>
          {!chosen && (
            <label className="relative order-last w-full sm:order-none sm:ms-4 sm:w-72">
              <span className="sr-only">{labels.search}</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={labels.search}
                className="w-full rounded-full border border-line bg-paper px-4 py-2 pe-9 text-sm outline-none focus:border-navy-700 focus:ring-4 focus:ring-navy-100"
              />
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden>
                <circle cx="9" cy="9" r="5.5" />
                <path d="m13.5 13.5 3 3" strokeLinecap="round" />
              </svg>
            </label>
          )}
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="ms-auto flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-navy-900"
            aria-label={labels.close}
          >
            ✕
          </button>
        </div>

        {chosen ? (
          <CreateStep key={chosen} locale={locale} unitId={unitId} afterId={afterId} kind={chosen} labels={labels} onBack={() => setChosen(null)} />
        ) : (
          <div className="grid max-h-[70vh] sm:grid-cols-[13rem_1fr]">
            <nav className="hidden border-e border-line bg-paper/60 p-3 sm:block" aria-label={labels.pickerTitle}>
              {ACTIVITY_CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategory(c.id);
                    document.getElementById(`cat-${unitId}-${c.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={`block w-full rounded-xl px-3 py-2.5 text-start text-sm font-medium transition ${
                    category === c.id ? "bg-white text-navy-900 shadow-sm ring-1 ring-line" : "text-muted hover:text-navy-900"
                  }`}
                >
                  {labels.categories[c.id]}
                </button>
              ))}
            </nav>
            <div className="max-h-[70vh] overflow-y-auto p-3 sm:p-4">
              {groups.length === 0 && <p className="px-3 py-8 text-center text-muted">{labels.noResults}</p>}
              {groups.map((c) => (
                <section key={c.id} id={`cat-${unitId}-${c.id}`} className="mb-3 scroll-mt-2">
                  <h3 className="px-2 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-crimson-600">{labels.categories[c.id]}</h3>
                  <ul>
                    {c.kinds.map((k) => (
                      <li key={k}>
                        <button
                          type="button"
                          data-kind={k}
                          onClick={() => setChosen(k)}
                          className="group flex w-full items-center gap-4 rounded-2xl px-2 py-2.5 text-start transition hover:bg-paper focus-visible:bg-paper"
                        >
                          <ActivityIcon kind={k} tile />
                          <span className="min-w-0">
                            <span className="block font-semibold text-navy-900 group-hover:underline">{labels.kinds[k].name}</span>
                            <span className="block text-sm text-muted">{labels.kinds[k].desc}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

function CreateStep({
  locale,
  unitId,
  afterId,
  kind,
  labels,
  onBack,
}: {
  locale: string;
  unitId: string;
  afterId: string | null;
  kind: ActivityKind;
  labels: Labels;
  onBack: () => void;
}) {
  const [state, formAction, pending] = useActionState<AdminFormState, FormData>(createActivity, {});
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);

  return (
    <form
      className="space-y-4 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="unit_id" value={unitId} />
      <input type="hidden" name="kind" value={kind} />
      {afterId && <input type="hidden" name="after_id" value={afterId} />}
      <div className="flex items-center gap-4 rounded-2xl bg-paper p-3">
        <ActivityIcon kind={kind} tile />
        <p className="text-sm text-muted">{labels.kinds[kind].desc}</p>
      </div>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-navy-900">{labels.titleLabel}</span>
        <input ref={inputRef} name="title" required maxLength={160} className={inputClass} />
      </label>
      {state.error && (
        <p role="alert" className="form-error text-sm text-crimson-700">
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button className={primaryBtn} disabled={pending}>
          {labels.create}
        </button>
        <button type="button" onClick={onBack} className="rounded-full px-4 py-2 text-sm font-medium text-muted hover:text-navy-900">
          <span aria-hidden className="inline-block rtl:rotate-180">←</span> {labels.back}
        </button>
      </div>
    </form>
  );
}
