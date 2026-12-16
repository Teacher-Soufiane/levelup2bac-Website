"use client";

import { useEffect, useRef, useState } from "react";
import { courseImageUrl } from "@/lib/course-page";
import { popupVideo } from "@/lib/popups/shared";

export type PopupContent = {
  title: string;
  body: string;
  image_path: string | null;
  button_label: string;
  button_url: string;
  coupon_code: string;
  video_url?: string;
  video_vertical?: boolean;
};

type Labels = {
  close: string;
  copy: string;
  copied: string;
  couponLabel: string;
};

/**
 * The popup window: dark backdrop, a card with the picture, title, text, coupon
 * (with a copy button) and the button. Closes with ✕, Esc or a tap outside.
 * Uses bg-white / text-navy-900 so dark mode re-colours it like the rest of the site.
 */
export function PopupCard({ popup, labels, onClose, onClick }: { popup: PopupContent; labels: Labels; onClose: () => void; onClick?: () => void }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const video = popup.video_url ? popupVideo(popup.video_url) : null;
  // The video takes the picture's place (the picture is its poster for .mp4 files).
  const image = video ? null : courseImageUrl(popup.image_path);
  const poster = courseImageUrl(popup.image_path) ?? undefined;
  const vertical = Boolean(popup.video_vertical);
  const media = Boolean(image || video);
  const external = /^https:\/\//.test(popup.button_url);

  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(popup.coupon_code);
    } catch {
      // Older phones: select the code so the student can copy it by hand.
      const el = document.getElementById("site-popup-code");
      if (el) window.getSelection()?.selectAllChildren(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div
      className="site-popup fixed inset-0 z-[60] flex items-end justify-center bg-navy-950/60 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={popup.title ? "site-popup-title" : undefined}
        className="site-popup-card relative flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-[var(--radius-card)] bg-white shadow-2xl ring-1 ring-black/5"
        // The window takes focus when it opens (for keyboards and screen readers), without a ring.
        style={{ outline: "none" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={labels.close}
          className={`absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full transition focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-400 ${
            media ? "bg-navy-950/55 text-white backdrop-blur hover:bg-navy-950/80" : "bg-navy-50 text-navy-900 hover:bg-navy-100"
          }`}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="overflow-y-auto overscroll-contain">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element -- teacher picture (already shrunk at upload)
            <img src={image} alt="" className="block max-h-[42vh] w-full bg-paper object-cover" />
          )}
          {video && (
            // Closing the popup removes the player, which stops the video.
            <div className="site-popup-video bg-black">
              <div className={`relative mx-auto ${vertical ? "aspect-[9/16] h-[min(60vh,34rem)] max-w-full" : "aspect-video w-full"}`}>
                {video.kind === "frame" ? (
                  <iframe
                    src={video.src}
                    title={popup.title || "Video"}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <video src={video.src} poster={poster} controls playsInline preload="metadata" className="absolute inset-0 h-full w-full" />
                )}
              </div>
            </div>
          )}
          <div className={`px-6 pb-6 ${media ? "pt-5" : "pt-12"}`}>
            {popup.title && (
              <h2 id="site-popup-title" dir="auto" className="font-display text-2xl font-semibold leading-snug text-navy-900">
                {popup.title}
              </h2>
            )}
            {popup.body && (
              <p dir="auto" className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-muted">
                {popup.body}
              </p>
            )}
            {popup.coupon_code && (
              <div className="site-popup-coupon mt-5 flex items-center gap-3 rounded-2xl border-2 border-dashed border-gold-400 bg-gold-100 p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-muted">{labels.couponLabel}</p>
                  <p id="site-popup-code" dir="ltr" className="truncate font-mono text-xl font-bold tracking-widest text-navy-900">
                    {popup.coupon_code}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copy}
                  className="shrink-0 rounded-full bg-navy-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-900"
                >
                  {copied ? labels.copied : labels.copy}
                </button>
              </div>
            )}
            {popup.button_label && popup.button_url && (
              <a
                href={popup.button_url}
                onClick={() => {
                  onClick?.();
                  onClose();
                }}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="site-popup-cta mt-5 flex w-full items-center justify-center rounded-full bg-crimson-500 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-crimson-500/25 transition hover:bg-crimson-600"
              >
                {popup.button_label}
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
