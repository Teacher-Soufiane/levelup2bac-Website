"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { setLibraryThumbnail } from "@/app/[locale]/admin/actions";

type Labels = { thumbnail: string; thumbnailHint: string; thumbnailSaving: string; thumbnailFailed: string; thumbnailSaved: string };

/** Shrinks a picture to at most 1280×720 and re-encodes it as JPEG, so any phone photo uploads quickly. */
async function toJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1280 / bitmap.width, 720 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.88));
}

/** "Thumbnail" button on a library video: pick a picture, it becomes the poster shown before the video starts. */
export function ThumbnailButton({ locale, videoId, labels }: { locale: string; videoId: string; labels: Labels }) {
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error">("idle");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setState("busy");
    try {
      const fd = new FormData();
      fd.set("locale", locale);
      fd.set("id", videoId);
      fd.set("image", await toJpeg(file), "thumbnail.jpg");
      const res = await setLibraryThumbnail(fd);
      setState("ok" in res ? "saved" : "error");
      if ("ok" in res) router.refresh();
    } catch {
      setState("error");
    }
  }

  return (
    <div className="text-sm">
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} onChange={pick} aria-label={labels.thumbnail} />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={state === "busy"}
        title={labels.thumbnailHint}
        className="set-thumbnail inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium text-navy-800 ring-1 ring-line hover:bg-paper disabled:opacity-60"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="10" r="1.6" />
          <path d="m21 16-5-5-8 8" />
        </svg>
        {state === "busy" ? labels.thumbnailSaving : labels.thumbnail}
      </button>
      {state === "saved" && <p className="thumbnail-saved mt-1 text-xs text-teal-700">{labels.thumbnailSaved}</p>}
      {state === "error" && <p role="alert" className="thumbnail-error mt-1 text-xs text-crimson-700">{labels.thumbnailFailed}</p>}
    </div>
  );
}
