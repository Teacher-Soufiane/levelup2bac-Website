"use client";

import { useEffect, useRef, useState } from "react";

/** Runs `fn` when the form around `ref` is reset (the "add" form clears itself after saving). */
function useFormReset(ref: React.RefObject<HTMLInputElement | null>, fn: () => void) {
  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    form.addEventListener("reset", fn);
    return () => form.removeEventListener("reset", fn);
  }, [ref, fn]);
}
import { courseImageUrl, IMAGE_ACCEPT, MAX_IMAGE_BYTES } from "@/lib/course-page";
import { uploadImage } from "@/components/admin/course-page-editor";
import { LibraryPicker } from "@/components/admin/library-picker";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { PopupCard, type PopupContent } from "./popup-card";

type ImageLabels = { add: string; change: string; remove: string; uploading: string; failed: string; tooBig: string };

/** Picture of a popup: uploaded straight to storage (shrunk first), its path sent with the form. */
export function PopupImageField({ id, initial, labels }: { id: string; initial: string | null; labels: ImageLabels }) {
  const [path, setPath] = useState(initial ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = courseImageUrl(path || null);
  const ref = useRef<HTMLInputElement>(null);
  const [first] = useState(initial ?? "");
  const [reset] = useState(() => () => setPath(first));
  useFormReset(ref, reset);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(labels.tooBig);
    setError(null);
    setBusy(true);
    try {
      setPath(await uploadImage("popups", "popup", file));
    } catch {
      setError(labels.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input ref={ref} type="hidden" name="image_path" value={path} />
      <input type="file" accept={IMAGE_ACCEPT} id={`popup-image-${id}`} className="sr-only" onChange={pick} disabled={busy} />
      <div className="flex flex-wrap items-center gap-3">
        <label
          htmlFor={`popup-image-${id}`}
          className="relative flex h-24 w-40 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-paper text-sm font-medium text-muted ring-1 ring-line transition hover:ring-2 hover:ring-navy-700"
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- uploaded picture
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <span>+ {labels.add}</span>
          )}
          {busy && <span className="absolute inset-0 flex items-center justify-center bg-white/85 text-xs font-semibold text-navy-900">{labels.uploading}</span>}
        </label>
        {url && (
          <div className="flex flex-col items-start gap-1 text-sm">
            <label htmlFor={`popup-image-${id}`} className="cursor-pointer font-semibold text-navy-800 hover:underline">
              {labels.change}
            </label>
            <button type="button" onClick={() => setPath("")} className="text-crimson-700 hover:underline">
              {labels.remove}
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-crimson-700">
          {error}
        </p>
      )}
    </div>
  );
}

/** Opens the popup as students will see it (saved version), without counting a view. */
export function PopupPreviewButton({
  popup,
  label,
  labels,
  className,
  dir,
}: {
  popup: PopupContent;
  label: string;
  labels: { close: string; copy: string; copied: string; couponLabel: string };
  className?: string;
  dir: "rtl" | "ltr";
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={className}>
        👁 {label}
      </button>
      {open && (
        <div dir={dir}>
          <PopupCard popup={popup} labels={labels} onClose={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}

/** "After a few seconds" shows the seconds box; "on exit" shows the phone note. */
export function PopupTriggerField({
  name,
  initial,
  initialDelay,
  options,
  delayLabel,
  exitHint,
  className,
}: {
  name: string;
  initial: string;
  initialDelay: number;
  options: { value: string; label: string }[];
  delayLabel: string;
  exitHint: string;
  className: string;
}) {
  const [trigger, setTrigger] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  const [reset] = useState(() => () => setTrigger(initial));
  useFormReset(ref, reset);
  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2">
        {options.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={trigger === o.value}
              onChange={() => setTrigger(o.value)}
              className="h-4 w-4 accent-navy-800"
            />
            {o.label}
          </label>
        ))}
      </div>
      <label className={trigger === "delay" ? "flex items-center gap-2 ps-6" : "hidden"}>
        <input ref={ref} name="delay_seconds" type="number" min={0} max={600} defaultValue={initialDelay} dir="ltr" className={`${className} w-24`} />
        <span className="text-sm text-muted">{delayLabel}</span>
      </label>
      {trigger === "exit" && <p className="ps-6 text-xs text-muted">{exitHint}</p>}
    </div>
  );
}

/** Video of a popup: a pasted link, or a video picked from the Bunny library. */
export function PopupVideoField({
  initial,
  initialVertical,
  labels,
  library,
  className,
}: {
  initial: string;
  initialVertical: boolean;
  labels: { video: string; hint: string; vertical: string };
  library?: { locale: string; labels: Dictionary["videoLibrary"] };
  className: string;
}) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLInputElement>(null);
  const [reset] = useState(() => () => setValue(initial));
  useFormReset(ref, reset);
  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-navy-900">{labels.video}</span>
      <input
        ref={ref}
        name="video"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        maxLength={1000}
        placeholder="https://youtu.be/…  ·  https://player.mediadelivery.net/embed/…"
        dir="ltr"
        className={`${className} font-mono text-sm`}
      />
      <span className="mt-1 block text-xs text-muted">{labels.hint}</span>
      {library && <LibraryPicker locale={library.locale} current={value} labels={library.labels} onPick={(id) => setValue(id)} />}
      <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
        <input type="checkbox" name="video_vertical" defaultChecked={initialVertical} className="h-4 w-4 accent-navy-800" />
        {labels.vertical}
      </label>
    </div>
  );
}
