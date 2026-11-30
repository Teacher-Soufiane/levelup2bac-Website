"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { IMAGE_ACCEPT, MAX_IMAGE_BYTES, courseImageUrl } from "@/lib/course-page";
import type { SubjectColor } from "@/lib/courses";
import { CourseCard } from "@/components/course/course-card";
import { ColorPicker } from "./color-picker";
import { inputClass } from "./controls";
import { uploadImage } from "./course-page-editor";

type Labels = Dictionary["courseSettings"]["general"];

/** Title, description, colour and card image, with a live preview of the students' course card. */
export function CourseCardFields({
  subjectId,
  initial,
  labels,
  colors,
  errors,
}: {
  subjectId: string;
  initial: { title: string; description: string; color: SubjectColor; image: string | null };
  labels: Labels;
  colors: { value: SubjectColor; label: string }[];
  errors: { tooBig: string; failed: string };
}) {
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [color, setColor] = useState(initial.color);
  const [image, setImage] = useState(initial.image);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(errors.tooBig);
    setError(null);
    setBusy(true);
    try {
      setImage(await uploadImage(subjectId, "course-card", file));
    } catch {
      setError(errors.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_15rem]">
      <div className="grid content-start gap-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">{labels.name}</span>
          <input name="title" required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} dir="auto" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-navy-900">{labels.description}</span>
          <textarea name="description" rows={3} maxLength={2000} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} dir="auto" />
        </label>
        <div
          onChange={(e) => {
            const t = e.target as HTMLInputElement;
            if (t.name === "color") setColor(t.value as SubjectColor);
          }}
        >
          <ColorPicker name="color" defaultValue={initial.color} label={labels.color} options={colors} />
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-navy-900">{labels.image}</span>
          <input type="hidden" name="card_image" value={image ?? ""} />
          <div className="flex flex-wrap items-center gap-2">
            <input type="file" accept={IMAGE_ACCEPT} className="sr-only" id="course-card-image" onChange={pick} disabled={busy} />
            <label
              htmlFor="course-card-image"
              className={`card-image-upload inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-900 ${busy ? "pointer-events-none opacity-60" : ""}`}
            >
              {busy ? labels.uploading : image ? labels.change : labels.upload}
            </label>
            {image && (
              <button type="button" onClick={() => setImage(null)} className="rounded-full px-3 py-2 text-sm font-medium text-navy-800 ring-1 ring-line hover:bg-paper">
                {labels.remove}
              </button>
            )}
          </div>
          <p className="mt-1.5 text-xs text-muted">{labels.imageHint}</p>
          {error && <p className="mt-1 text-sm text-crimson-700">{error}</p>}
        </div>
      </div>
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{labels.preview}</p>
        <div className="card-preview">
          <CourseCard title={title || "…"} description={description} color={color} imageUrl={courseImageUrl(image)} />
        </div>
      </div>
    </div>
  );
}

/** The course address with a copy button. */
export function CopyLink({ url, labels }: { url: string; labels: { copy: string; copied: string } }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input readOnly value={url} aria-label={labels.copy} dir="ltr" onFocus={(e) => e.currentTarget.select()} className={`${inputClass} course-url min-w-0 flex-1 bg-paper text-sm`} />
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {}
        }}
        className="copy-url whitespace-nowrap rounded-full bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900"
      >
        {copied ? labels.copied : labels.copy}
      </button>
    </div>
  );
}
