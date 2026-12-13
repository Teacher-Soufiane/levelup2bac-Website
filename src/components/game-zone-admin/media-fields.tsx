"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET, mediaUrl, newMediaPath, type QuestionMedia } from "@/lib/game-zone/admin";
import { Spinner, btn, input, label, useToast } from "./ui";

const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Optional picture, sound and example sentence of a question. Files go straight
 * to the public game-media bucket (only admins may upload); the path is saved
 * with the question.
 */
export function MediaFields({ value, onChange }: { value: QuestionMedia; onChange: (m: QuestionMedia) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState<"image" | "audio" | null>(null);
  const has = Boolean(value.image || value.audio || value.example);

  const upload = async (file: File, kind: "image" | "audio") => {
    const path = newMediaPath(file, kind);
    if (!path) return toast("error", kind === "image" ? "Use a JPG, PNG, WebP or GIF picture." : "Use an MP3, M4A, WAV, OGG or WebM sound.");
    if (file.size > MAX_BYTES) return toast("error", "The file is too big (10 MB at most).");
    setBusy(kind);
    const { error } = await createClient().storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
    setBusy(null);
    if (error) {
      return toast(
        "error",
        error.message.toLowerCase().includes("bucket") ? "The Game Admin database update (part 3) has not been run yet." : "The file could not be uploaded. Try again.",
      );
    }
    onChange({ ...value, [kind]: path });
    toast("info", `${kind === "image" ? "Picture" : "Sound"} uploaded. Save the question to keep it.`);
  };

  return (
    <details className="rounded-xl border border-navy-100 px-3 py-2.5" open={has}>
      <summary className="cursor-pointer text-sm font-semibold text-navy-900">
        Picture, sound and example <span className="font-normal text-muted">(optional)</span>
      </summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div>
          <p className={label}>Picture</p>
          {value.image ? (
            <div className="grid gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-uploaded picture served by storage */}
              <img src={mediaUrl(value.image) ?? ""} alt="Picture of the question" className="max-h-40 w-auto rounded-lg border border-navy-100 object-contain" />
              <button type="button" className={`${btn.ghost} justify-self-start text-crimson-700`} onClick={() => onChange({ ...value, image: null })}>
                Remove picture
              </button>
            </div>
          ) : (
            <FilePick accept="image/jpeg,image/png,image/webp,image/gif" busy={busy === "image"} disabled={busy !== null} onPick={(f) => upload(f, "image")} text="Add a picture" />
          )}
          <p className="mt-1 text-xs text-muted">Shown above the question, e.g. a photo to describe.</p>
        </div>
        <div>
          <p className={label}>Sound</p>
          {value.audio ? (
            <div className="grid gap-2">
              <audio controls src={mediaUrl(value.audio) ?? ""} className="w-full" />
              <button type="button" className={`${btn.ghost} justify-self-start text-crimson-700`} onClick={() => onChange({ ...value, audio: null })}>
                Remove sound
              </button>
            </div>
          ) : (
            <FilePick accept="audio/*" busy={busy === "audio"} disabled={busy !== null} onPick={(f) => upload(f, "audio")} text="Add a sound" />
          )}
          <p className="mt-1 text-xs text-muted">Students can play it, e.g. the pronunciation of a word.</p>
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="gz-example">
            Example sentence
          </label>
          <input
            id="gz-example"
            className={input}
            value={value.example ?? ""}
            maxLength={300}
            dir="ltr"
            placeholder="Every citizen has the right to vote."
            onChange={(e) => onChange({ ...value, example: e.target.value })}
          />
          <p className="mt-1 text-xs text-muted">Shown after the student answers, with the explanation, so it never gives the answer away.</p>
        </div>
      </div>
    </details>
  );
}

function FilePick({ accept, busy, disabled, onPick, text }: { accept: string; busy: boolean; disabled: boolean; onPick: (f: File) => void; text: string }) {
  return (
    <label className={`${btn.secondary} cursor-pointer ${disabled ? "pointer-events-none opacity-60" : ""}`}>
      {busy ? <Spinner /> : "＋"} {busy ? "Uploading…" : text}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        disabled={disabled}
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onPick(f);
        }}
      />
    </label>
  );
}
