"use client";

import { useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { inputClass } from "./controls";
import { LibraryPicker } from "./library-picker";

export type VideoSource = "bunny" | "wistia" | "vimeo";

/**
 * Where an interactive-video activity's video lives: Bunny Stream (protected,
 * with questions during the video), or the teacher's existing Wistia / Vimeo
 * library (plays as is; the student marks it complete).
 */
export function VideoSourceField({
  initialSource,
  values,
  labels,
  bunnyNotes,
  library,
}: {
  initialSource: VideoSource;
  values: Record<VideoSource, string>;
  labels: {
    video: string;
    source: string;
    sources: Record<VideoSource, { name: string; help: string; placeholder: string }>;
    externalNote: string;
  };
  bunnyNotes?: React.ReactNode;
  /** Offer "Choose from the library" (Bunny API key set). */
  library?: { locale: string; labels: Dictionary["videoLibrary"] };
}) {
  const [source, setSource] = useState<VideoSource>(initialSource);
  // A video chosen from the library, until the saved value catches up (or an upload replaces it).
  const [picked, setPicked] = useState<{ id: string; over: string } | null>(null);
  const vals = picked && picked.over === values.bunny ? { ...values, bunny: picked.id } : values;
  const s = labels.sources[source];
  return (
    <fieldset className="block">
      <legend className="mb-1.5 block text-sm font-medium text-navy-900">{labels.video}</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={labels.source}>
        {(["bunny", "wistia", "vimeo"] as const).map((v) => (
          <label
            key={v}
            className={`video-source cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium ring-1 transition ${source === v ? "bg-navy-800 text-white ring-navy-800" : "text-navy-800 ring-line hover:bg-paper"}`}
          >
            <input type="radio" className="sr-only" name="video_source" value={v} checked={source === v} onChange={() => setSource(v)} />
            {labels.sources[v].name}
          </label>
        ))}
      </div>
      <input
        key={`${source}:${vals[source]}`}
        name="video"
        defaultValue={vals[source]}
        placeholder={s.placeholder}
        dir="ltr"
        className={`${inputClass} mt-3 font-mono text-sm`}
        aria-label={`${labels.video} · ${s.name}`}
        aria-describedby="video-help"
      />
      <span id="video-help" className="mt-1 block text-xs text-muted">
        {s.help}
      </span>
      {source === "bunny" && library && (
        <LibraryPicker locale={library.locale} current={vals.bunny} labels={library.labels} onPick={(id) => setPicked({ id, over: values.bunny })} />
      )}
      {source === "bunny" ? bunnyNotes : <span className="mt-2 block rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-900">{labels.externalNote}</span>}
    </fieldset>
  );
}
