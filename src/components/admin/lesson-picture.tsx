"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setLessonThumbnail } from "@/app/[locale]/admin/actions";
import { IMAGE_ACCEPT, MAX_IMAGE_BYTES } from "@/lib/course-page";
import { uploadImage } from "./course-page-editor";

type Labels = { title: string; lead: string; add: string; change: string; remove: string; uploading: string; failed: string; tooBig: string; fromVideo: string };

/** The picture shown on this activity's card in the course grid, set from the activity editor. */
export function LessonPicture({
  locale,
  subjectId,
  lessonId,
  url,
  fallbackUrl,
  labels,
}: {
  locale: string;
  subjectId: string;
  lessonId: string;
  url: string | null;
  fallbackUrl: string | null;
  labels: Labels;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const shown = url ?? fallbackUrl;

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(labels.tooBig);
    setError(null);
    setBusy(true);
    try {
      const path = await uploadImage(subjectId, "card", file);
      const res = await setLessonThumbnail({ locale, lessonId, path });
      if (res.error) throw new Error(res.error);
      router.refresh();
    } catch {
      setError(labels.failed);
    } finally {
      setBusy(false);
    }
  }

  async function clear() {
    setBusy(true);
    await setLessonThumbnail({ locale, lessonId, path: null });
    setBusy(false);
    router.refresh();
  }

  return (
    <section className="lesson-picture rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-card sm:p-6">
      <h2 className="text-lg font-semibold text-navy-900">{labels.title}</h2>
      <p className="mb-4 mt-1 text-sm text-muted">{labels.lead}</p>
      <input type="file" accept={IMAGE_ACCEPT} id={`picture-${lessonId}`} className="sr-only" onChange={pick} disabled={busy} />
      <label
        htmlFor={`picture-${lessonId}`}
        className="group relative block aspect-video cursor-pointer overflow-hidden rounded-xl bg-paper ring-1 ring-line transition hover:ring-2 hover:ring-navy-700"
      >
        {shown ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded image of any size, served by storage
          <img src={shown} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full items-center justify-center text-sm font-medium text-muted">+ {labels.add}</span>
        )}
        {shown && !busy && (
          <span className="absolute inset-x-0 bottom-0 bg-navy-950/70 py-1.5 text-center text-xs font-semibold text-white">
            {url ? labels.change : `${labels.fromVideo} · ${labels.add}`}
          </span>
        )}
        {busy && <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-sm font-semibold text-navy-900">{labels.uploading}</span>}
      </label>
      {url && (
        <button type="button" onClick={clear} disabled={busy} className="picture-remove mt-2 text-sm text-crimson-700 hover:underline">
          {labels.remove}
        </button>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-crimson-700">
          {error}
        </p>
      )}
    </section>
  );
}
