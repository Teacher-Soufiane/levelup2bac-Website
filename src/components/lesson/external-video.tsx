"use client";

import { useEffect, useState } from "react";

/**
 * A video from the teacher's Wistia or Vimeo library. The student's email drifts
 * over it like on protected videos; questions during the video and automatic
 * completion need a Bunny video, so the student marks these complete.
 */
export function ExternalVideo({ src, title, watermark, host }: { src: string; title: string; watermark: string; host: "wistia" | "vimeo" }) {
  const [corner, setCorner] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setCorner((c) => (c + 1) % 4), 20000);
    return () => clearInterval(timer);
  }, []);
  const position = ["top-3 start-3", "top-3 end-3", "bottom-14 end-3", "bottom-14 start-3"][corner];

  return (
    <div className="external-video relative overflow-hidden rounded-2xl bg-navy-950 shadow-card" style={{ aspectRatio: "16 / 9" }} data-host={host}>
      <iframe
        src={src}
        title={title}
        className="absolute inset-0 h-full w-full border-0"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <span
        aria-hidden
        dir="ltr"
        className={`video-watermark pointer-events-none absolute ${position} select-none rounded bg-black/20 px-2 py-0.5 font-mono text-[11px] text-white/45 transition-all duration-1000`}
      >
        {watermark}
      </span>
    </div>
  );
}
