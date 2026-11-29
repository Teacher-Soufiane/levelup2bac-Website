"use client";

import { useEffect, useState } from "react";

/**
 * Bunny Stream player in a 16:9 frame, with a faint watermark carrying the
 * student's email that drifts between corners. The watermark does not stop
 * screen recording, but it makes a recorded copy traceable, which discourages it.
 */
export function VideoPlayer({ src, title, watermark }: { src: string; title: string; watermark: string }) {
  const [corner, setCorner] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCorner((c) => (c + 1) % 4), 20000);
    return () => clearInterval(timer);
  }, []);

  const position = ["top-3 start-3", "top-3 end-3", "bottom-14 end-3", "bottom-14 start-3"][corner];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-navy-950 shadow-card" style={{ aspectRatio: "16 / 9" }}>
      <iframe
        src={src}
        title={title}
        loading="lazy"
        className="absolute inset-0 h-full w-full border-0"
        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <span
        aria-hidden
        dir="ltr"
        className={`pointer-events-none absolute ${position} select-none rounded bg-black/20 px-2 py-0.5 font-mono text-[11px] text-white/45 transition-all duration-1000`}
      >
        {watermark}
      </span>
    </div>
  );
}
