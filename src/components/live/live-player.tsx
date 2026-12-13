"use client";

import { useState } from "react";

/** The live (or recording) inside the site, with YouTube's chat beside it when there is one. */
export function LivePlayer({ src, chatSrc, title, labels }: { src: string; chatSrc?: string | null; title: string; labels: { showChat: string; hideChat: string } }) {
  const [chat, setChat] = useState(true);
  return (
    <div className="live-player">
      <div className={`grid gap-3 ${chatSrc && chat ? "lg:grid-cols-[minmax(0,1fr)_22rem]" : ""}`}>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
          <iframe
            src={src}
            title={title}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
        {chatSrc && chat && (
          <iframe src={chatSrc} title="Chat" className="h-[26rem] w-full rounded-2xl bg-white lg:h-full" />
        )}
      </div>
      {chatSrc && (
        <button type="button" onClick={() => setChat((c) => !c)} className="mt-2 text-sm font-semibold text-white/80 underline-offset-4 hover:underline">
          💬 {chat ? labels.hideChat : labels.showChat}
        </button>
      )}
    </div>
  );
}
