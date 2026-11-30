"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { addMaterial } from "@/app/[locale]/admin/actions";

const MAX_BYTES = 50 * 1024 * 1024;

/** Keeps letters, digits, dot, dash and underscore so storage paths stay valid. */
function safeName(name: string) {
  const dot = name.lastIndexOf(".");
  const base = (dot > 0 ? name.slice(0, dot) : name).normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(0, 80);
  const ext = dot > 0 ? name.slice(dot).replace(/[^\w.]/g, "").slice(0, 12) : "";
  return `${base || "file"}${ext}`;
}

export const MAX_UPLOAD_BYTES = MAX_BYTES;

/** Uploads one file to the private "materials" bucket and attaches it to a lesson. Throws on failure. */
export async function uploadMaterial(locale: string, lessonId: string, file: File) {
  const supabase = createClient();
  const path = `${lessonId}/${crypto.randomUUID()}-${safeName(file.name)}`;
  const { error: uploadError } = await supabase.storage
    .from("materials")
    .upload(path, file, { contentType: file.type || "application/octet-stream", upsert: false });
  if (uploadError) throw uploadError;
  const result = await addMaterial({ locale, lessonId, fileName: file.name, storagePath: path, sizeBytes: file.size, mimeType: file.type });
  if (result.error) throw new Error(result.error);
}

/** Uploads a file straight from the browser to the private "materials" bucket. */
export function MaterialUploader({
  lessonId,
  locale,
  labels,
  accept,
}: {
  lessonId: string;
  locale: string;
  labels: { upload: string; uploading: string; failed: string; tooBig: string };
  accept?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;
    setError(null);
    if (files.some((f) => f.size > MAX_BYTES)) {
      setError(labels.tooBig);
      return;
    }
    setBusy(true);
    try {
      for (const file of files) await uploadMaterial(locale, lessonId, file);
      router.refresh();
    } catch {
      setError(labels.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input ref={inputRef} type="file" multiple accept={accept} className="sr-only" id="material-file" onChange={onChange} disabled={busy} />
      <label
        htmlFor="material-file"
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-navy-700/40 bg-white px-4 py-2 text-sm font-medium text-navy-800 transition hover:border-navy-700 ${busy ? "pointer-events-none opacity-60" : ""}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
          <path d="M10 3a1 1 0 0 1 1 1v6.6l2.3-2.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 1.4-1.4L9 10.6V4a1 1 0 0 1 1-1Zm-6 12a1 1 0 0 1 1 1h10a1 1 0 1 1 2 0 2 2 0 0 1-2 2H5a2 2 0 0 1-2-2 1 1 0 0 1 1-1Z" />
        </svg>
        {busy ? labels.uploading : labels.upload}
      </label>
      {error && (
        <p role="alert" className="form-error mt-2 text-sm text-crimson-700">
          {error}
        </p>
      )}
    </div>
  );
}
