"use client";

import { useState } from "react";
import { inputClass } from "./controls";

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
}) {
  const [source, setSource] = useState<VideoSource>(initialSource);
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
        key={`${source}:${values[source]}`}
        name="video"
        defaultValue={values[source]}
        placeholder={s.placeholder}
        dir="ltr"
        className={`${inputClass} mt-3 font-mono text-sm`}
        aria-label={`${labels.video} · ${s.name}`}
        aria-describedby="video-help"
      />
      <span id="video-help" className="mt-1 block text-xs text-muted">
        {s.help}
      </span>
      {source === "bunny" ? bunnyNotes : <span className="mt-2 block rounded-lg bg-navy-50 px-3 py-2 text-xs text-navy-900">{labels.externalNote}</span>}
    </fieldset>
  );
}
