"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { VideoUploader } from "./video-uploader";

type Labels = Dictionary["videoUpload"];
type Item = { key: string; file: File };

const VIDEO_ACCEPT = "video/*,.mp4,.mov,.m4v,.mkv,.webm,.avi";

/**
 * "Add video": a full-window chooser with one big "Upload your video" card
 * (click it or drop files on it), then the files upload one after another,
 * each with its own progress bar.
 */
export function LibraryUpload({ locale, labels }: { locale: string; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    dialog.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  function add(list: FileList | null) {
    const files = Array.from(list ?? []).filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|m4v|mkv|webm|avi)$/i.test(f.name));
    if (!files.length) return;
    setItems((cur) => [...cur, ...files.map((file) => ({ key: `${file.name}:${file.size}:${file.lastModified}:${Math.random()}`, file }))]);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="add-video inline-flex items-center gap-2 rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-crimson-700"
      >
        <span aria-hidden className="text-lg leading-none">
          +
        </span>
        {labels.addVideo}
      </button>

      <input
        ref={input}
        type="file"
        multiple
        accept={VIDEO_ACCEPT}
        className="sr-only"
        id="library-files"
        aria-label={labels.addVideo}
        tabIndex={-1}
        onChange={(e) => {
          add(e.target.files);
          e.target.value = "";
        }}
      />

      {items.length > 0 && (
        <ul className="upload-queue mt-5 grid gap-3">
          {items.map((it, i) => (
            <li key={it.key}>
              <VideoUploader
                locale={locale}
                lessonId={null}
                title=""
                labels={labels}
                file={it.file}
                start={i <= active}
                onFinished={() => setActive((a) => (a === i ? a + 1 : a))}
              />
            </li>
          ))}
        </ul>
      )}

      {open && (
        <div
          ref={dialog}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-video-title"
          className="add-video-dialog fixed inset-0 z-50 flex flex-col bg-paper/95 backdrop-blur-sm"
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            add(e.dataTransfer.files);
          }}
        >
          <div className="flex justify-end p-4">
            <button type="button" onClick={() => setOpen(false)} aria-label={labels.close} className="close-dialog flex h-10 w-10 items-center justify-center rounded-full text-navy-900 hover:bg-white">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-6 w-6" aria-hidden>
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="flex flex-1 flex-col items-center justify-center px-4 pb-16 text-center">
            <p className="text-muted">{labels.dialogKicker}</p>
            <h2 id="add-video-title" className="mt-1 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">
              {labels.dialogTitle}
            </h2>
            <label
              htmlFor="library-files"
              data-autofocus
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  input.current?.click();
                }
              }}
              className={`upload-card mt-10 block w-full max-w-sm cursor-pointer overflow-hidden rounded-3xl border bg-white text-start shadow-card transition hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-400 ${
                dragging ? "border-navy-800 ring-4 ring-navy-800/20" : "border-line"
              }`}
            >
              <span className="relative flex h-44 items-center justify-center bg-navy-50">
                <span aria-hidden className="absolute h-24 w-24 rounded-full border-4 border-dashed border-navy-700/25" />
                <span className="relative flex h-20 w-24 items-center justify-center rounded-xl bg-white shadow-md ring-1 ring-navy-950/10">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-9 w-9 text-navy-800" aria-hidden>
                    <path d="M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14" />
                  </svg>
                  <span className="absolute -bottom-3 -end-3 rounded-md bg-crimson-600 px-2 py-0.5 text-xs font-bold tracking-wide text-white">VIDEO</span>
                </span>
              </span>
              <span className="block p-5">
                <span className="block text-lg font-semibold text-navy-900">{labels.uploadTitle}</span>
                <span className="mt-1 block text-sm text-muted">{dragging ? labels.dropHere : labels.uploadLead}</span>
              </span>
            </label>
            <p className="mt-5 max-w-sm text-xs text-muted">{labels.hint}</p>
          </div>
        </div>
      )}
    </>
  );
}
