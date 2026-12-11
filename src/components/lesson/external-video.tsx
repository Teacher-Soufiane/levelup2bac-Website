"use client";

import { ProtectedFrame, type WatermarkInfo } from "./protected-frame";

/**
 * A video from the teacher's Wistia or Vimeo library. The student's watermark
 * jumps around it like on protected videos; questions during the video and
 * watch tracking need a Bunny video, so these complete after enough time on the page.
 */
export function ExternalVideo({
  src,
  title,
  watermark,
  host,
  labels,
}: {
  src: string;
  title: string;
  watermark: WatermarkInfo;
  host: "wistia" | "vimeo";
  labels: { fullscreen: string; exitFullscreen: string };
}) {
  return (
    <div className="external-video" data-host={host}>
      <ProtectedFrame watermark={watermark} labels={labels}>
        <iframe
          src={src}
          title={title}
          className="absolute inset-0 h-full w-full border-0"
          allow="autoplay; picture-in-picture; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </ProtectedFrame>
    </div>
  );
}
