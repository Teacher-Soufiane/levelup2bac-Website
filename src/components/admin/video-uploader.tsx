"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Upload as TusUpload } from "tus-js-client";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { finishVideoUpload, resumeVideoUpload, startVideoUpload, videoStatus } from "@/app/[locale]/admin/actions";
import type { UploadTicket } from "@/lib/video/bunny";

type Labels = Dictionary["videoUpload"];
type Phase = "idle" | "uploading" | "paused" | "retrying" | "saving" | "done" | "error";

const RESUME_KEY = "lu2b-video-uploads";
const RETRY_DELAYS = [1500, 3000, 5000, 10000, 20000, 30000, 60000, 60000, 60000, 120000, 120000, 300000];

function remembered(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(RESUME_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function remember(fp: string, videoId: string | null) {
  try {
    const all = remembered();
    if (videoId) all[fp] = videoId;
    else delete all[fp];
    localStorage.setItem(RESUME_KEY, JSON.stringify(all));
  } catch {}
}

function size(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  return `${Math.max(0, Math.round(bytes / 1024 ** 2))} MB`;
}
function clock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, "0")} min` : m ? `${m} min` : `${s % 60} s`;
}

/**
 * Upload a video file straight from the browser to Bunny Stream with the
 * resumable TUS protocol: no size limit, survives dropped connections (it
 * retries by itself) and even a closed page (choose the same file again and it
 * continues where it stopped).
 */
export function VideoUploader({
  locale,
  lessonId,
  title,
  labels,
  file: queued,
  start = true,
  onFinished,
}: {
  locale: string;
  lessonId: string | null;
  title: string;
  labels: Labels;
  /** A file chosen elsewhere (library queue): uploaded once `start` is true, no file button shown. */
  file?: File;
  start?: boolean;
  onFinished?: (ok: boolean) => void;
}) {
  // Without an activity (video library) the video is only added to the library.
  const slot = lessonId ?? "library";
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const upload = useRef<TusUpload | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [file, setFile] = useState<File | null>(null);
  const [sent, setSent] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [resumed, setResumed] = useState(false);
  const sample = useRef<{ t: number; b: number } | null>(null);

  const busy = phase === "uploading" || phase === "retrying" || phase === "saving";
  const finished = useRef(onFinished);
  useEffect(() => {
    finished.current = onFinished;
  }, [onFinished]);
  useEffect(() => {
    if (phase === "done") finished.current?.(true);
    if (phase === "error") finished.current?.(false);
  }, [phase]);
  const begun = useRef(false);
  useEffect(() => {
    if (!queued || !start || begun.current) return;
    begun.current = true;
    void begin(queued);
    // begin is stable enough for a one-time start
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queued, start]);
  useEffect(() => {
    if (!busy && phase !== "paused") return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy, phase]);

  async function begin(f: File) {
    setFile(f);
    setSent(0);
    setSpeed(0);
    setResumed(false);
    setPhase("uploading");
    sample.current = null;
    const fp = `${slot}:${f.name}:${f.size}:${f.lastModified}`;
    const { Upload } = await import("tus-js-client");

    // Same file chosen again for this activity: continue the earlier upload.
    const earlierId = remembered()[fp];
    let ticket: UploadTicket | { error: true } = earlierId
      ? await resumeVideoUpload({ locale, videoId: earlierId })
      : await startVideoUpload({ locale, title: title || f.name });
    if ("error" in ticket) return setPhase("error");

    const make = (t: UploadTicket) =>
      new Upload(f, {
        endpoint: t.endpoint,
        retryDelays: RETRY_DELAYS,
        headers: { AuthorizationSignature: t.signature, AuthorizationExpire: String(t.expire), VideoId: t.videoId, LibraryId: t.libraryId },
        metadata: { filetype: f.type || "video/mp4", title: title || f.name },
        fingerprint: async () => `lu2b-tus:${fp}:${t.videoId}`,
        storeFingerprintForResuming: true,
        removeFingerprintOnSuccess: true,
        onShouldRetry: () => {
          setPhase("retrying");
          return true;
        },
        onProgress: (bytes) => {
          setPhase("uploading");
          setSent(bytes);
          const now = Date.now();
          const prev = sample.current;
          if (!prev) sample.current = { t: now, b: bytes };
          else if (now - prev.t > 2000) {
            setSpeed(((bytes - prev.b) / (now - prev.t)) * 1000);
            sample.current = { t: now, b: bytes };
          }
        },
        onError: () => setPhase("error"),
        onSuccess: async () => {
          remember(fp, null);
          setSent(f.size);
          setPhase("saving");
          if (lessonId) {
            const res = await finishVideoUpload({ locale, lessonId, videoId: t.videoId });
            if (res.error) return setPhase("error");
          }
          setPhase("done");
          router.refresh();
        },
      });

    let up = make(ticket);
    if (earlierId) {
      const previous = await up.findPreviousUploads();
      if (previous.length) {
        up.resumeFromPreviousUpload(previous[0]);
        setResumed(true);
      } else {
        // Nothing to continue on this device: start a fresh video.
        const fresh = await startVideoUpload({ locale, title: title || f.name });
        if ("error" in fresh) return setPhase("error");
        ticket = fresh;
        up = make(ticket);
      }
    }
    remember(fp, ticket.videoId);
    upload.current = up;
    up.start();
  }

  function pause() {
    void upload.current?.abort();
    setPhase("paused");
  }
  function resume() {
    sample.current = null;
    setPhase("uploading");
    upload.current?.start();
  }

  const total = file?.size ?? 0;
  const pct = total ? Math.min(100, (sent / total) * 100) : 0;
  const left = speed > 0 ? (total - sent) / speed : null;

  return (
    <div className="video-uploader mt-3 rounded-2xl border border-dashed border-navy-700/30 bg-white p-4" data-phase={phase}>
      {queued && phase === "idle" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="min-w-0 truncate font-medium text-navy-900" dir="auto">
            {queued.name}
          </span>
          <span className="upload-waiting text-xs text-muted">
            <bdi dir="ltr">{size(queued.size)}</bdi> · {labels.waiting}
          </span>
        </div>
      ) : queued && phase === "done" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="min-w-0 truncate font-medium text-navy-900" dir="auto">
            {queued.name}
          </span>
          <span className="upload-done text-xs font-semibold text-teal-700">✓ {labels.done}</span>
        </div>
      ) : phase === "idle" || phase === "done" ? (
        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={input}
            type="file"
            accept="video/*,.mp4,.mov,.m4v,.mkv,.webm,.avi"
            id={`video-file-${slot}`}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void begin(f);
            }}
          />
          <label
            htmlFor={`video-file-${slot}`}
            className="upload-video inline-flex cursor-pointer items-center gap-2 rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-crimson-700"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
              <path d="M10 17a1 1 0 0 1-1-1V6.4L6.7 8.7a1 1 0 0 1-1.4-1.4l4-4a1 1 0 0 1 1.4 0l4 4a1 1 0 1 1-1.4 1.4L11 6.4V16a1 1 0 0 1-1 1Z" />
            </svg>
            {phase === "done" ? labels.another : labels.choose}
          </label>
          <span className="text-xs text-muted">{phase === "done" ? labels.done : labels.hint}</span>
        </div>
      ) : (
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <span className="min-w-0 truncate font-medium text-navy-900" dir="auto">
              {file?.name}
            </span>
            <span className="upload-percent font-semibold text-navy-900" dir="ltr">
              {pct.toFixed(pct < 10 ? 1 : 0)} %
            </span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-paper-deep" role="progressbar" aria-label={labels.uploadTitle} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pct)}>
            <div className={`h-full rounded-full transition-[width] duration-500 ${phase === "error" ? "bg-crimson-600" : "bg-teal-600"}`} style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span dir="ltr">
              {size(sent)} / {size(total)}
            </span>
            {phase === "uploading" && speed > 0 && (
              <span>
                <bdi dir="ltr">{size(speed)}/s</bdi> · {labels.left} {left !== null ? clock(left) : "…"}
              </span>
            )}
            {resumed && phase === "uploading" && <span className="text-teal-700">{labels.resumed}</span>}
            {phase === "retrying" && <span className="upload-retrying font-medium text-amber-700">{labels.retrying}</span>}
            {phase === "paused" && <span className="font-medium text-navy-900">{labels.paused}</span>}
            {phase === "saving" && <span className="font-medium text-navy-900">{labels.saving}</span>}
            {phase === "error" && <span className="font-medium text-crimson-700">{labels.failed}</span>}
            <span className="ms-auto flex gap-2">
              {(phase === "uploading" || phase === "retrying") && (
                <button type="button" onClick={pause} className="upload-pause rounded-full px-3 py-1 font-semibold text-navy-800 ring-1 ring-line hover:bg-paper">
                  {labels.pause}
                </button>
              )}
              {(phase === "paused" || phase === "error") && (
                <button type="button" onClick={resume} className="upload-resume rounded-full bg-navy-800 px-3 py-1 font-semibold text-white hover:bg-navy-900">
                  {labels.resume}
                </button>
              )}
            </span>
          </div>
          {busy && <p className="mt-2 text-xs text-muted">{labels.keepOpen}</p>}
        </div>
      )}
    </div>
  );
}

/** Encoding progress of the activity's Bunny video, refreshed until it's ready. */
export function VideoProcessing({ locale, videoId, labels }: { locale: string; videoId: string; labels: Labels }) {
  const [status, setStatus] = useState<Awaited<ReturnType<typeof videoStatus>>>(null);
  useEffect(() => {
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    async function tick() {
      const s = await videoStatus({ locale, videoId });
      if (stop) return;
      setStatus(s);
      if (s && (s.state === "processing" || s.state === "uploading")) timer = setTimeout(tick, 8000);
    }
    void tick();
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [locale, videoId]);
  if (!status) return null;
  const text =
    status.state === "ready"
      ? labels.ready
      : status.state === "failed"
        ? labels.encodeFailed
        : status.state === "missing"
          ? labels.missing
          : status.state === "uploading"
            ? labels.notUploaded
            : `${labels.processing} ${status.progress} %`;
  const tone = status.state === "ready" ? "bg-teal-50 text-teal-800" : status.state === "processing" ? "bg-gold-100 text-navy-900" : "bg-crimson-50 text-crimson-700";
  return (
    <p className={`video-status mt-2 rounded-lg px-3 py-2 text-xs font-medium ${tone}`} data-state={status.state}>
      {text}
    </p>
  );
}
