"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export type WatermarkInfo = { email: string; id: string };

type Props = {
  watermark: WatermarkInfo;
  /** Closes full screen, e.g. when a question pops up under the video. */
  exitFullscreen?: boolean;
  labels: { fullscreen: string; exitFullscreen: string };
  /** Told when the frame enters or leaves full screen. */
  onFullChange?: (full: boolean) => void;
  /** Shown on top of the video inside the frame, so it stays visible in full screen. */
  overlay?: ReactNode;
  /**
   * The Bunny player draws its own full-screen button in the bottom-right
   * corner. The player isn't allowed to go full screen itself (that would hide
   * the watermark), so a click there only flips its icon. An invisible button
   * on top of that corner sends the click to this frame's full screen instead.
   */
  catchPlayerFullscreen?: boolean;
  children: ReactNode;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * The frame around a lesson video. The student's email and a short ID jump
 * to a new random spot every 12 to 18 seconds, so a screen recording can't crop
 * it out and a leaked copy points back to the student.
 *
 * Full screen is done on this frame, not on the player inside it, so the
 * watermark stays on screen. The player itself isn't allowed to go full screen.
 * Phones that can't put a page element in full screen (iPhone) get a frame
 * that covers the whole window instead.
 */
export function ProtectedFrame({ watermark, exitFullscreen, labels, onFullChange, overlay, catchPlayerFullscreen, children }: Props) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState({ x: 50, y: 40 });
  const [shown, setShown] = useState(true);
  const [native, setNative] = useState(false);
  const [covering, setCovering] = useState(false);
  const full = native || covering;
  // The part of the frame the video picture actually fills. Lesson videos are
  // 16:9; when the frame has another shape (a phone held upright in full
  // screen) the player adds dark bars, and the watermark must stay off them.
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const width = Math.min(w, (h * 16) / 9);
      const height = Math.min(h, (w * 9) / 16);
      setBox({ left: (w - width) / 2, top: (h - height) / 2, width, height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    onFullChange?.(full);
  }, [full, onFullChange]);

  // Fade out, jump somewhere else, fade back in.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const hop = () => {
      setShown(false);
      timer = setTimeout(() => {
        // x/y are percentages; the label is shifted back by the same amount
        // so it always stays inside the frame. The bottom strip is left for
        // the player's controls.
        setSpot({ x: rand(0, 100), y: rand(2, 78) });
        setShown(true);
        timer = setTimeout(hop, rand(12000, 18000));
      }, 1000);
    };
    timer = setTimeout(hop, rand(5000, 8000));
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onChange = () => setNative(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    document.addEventListener("webkitfullscreenchange", onChange);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      document.removeEventListener("webkitfullscreenchange", onChange);
    };
  }, []);

  const leave = useCallback(() => {
    setCovering(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    if (full) return leave();
    const el = frameRef.current as (HTMLDivElement & { webkitRequestFullscreen?: () => void }) | null;
    if (!el) return;
    if (el.requestFullscreen && document.fullscreenEnabled) {
      el.requestFullscreen().catch(() => setCovering(true));
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    } else {
      setCovering(true);
    }
  }, [full, leave]);

  if (exitFullscreen && covering) setCovering(false);
  useEffect(() => {
    if (exitFullscreen && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }, [exitFullscreen]);

  // The window-covering frame: no page scrolling behind it, Escape closes it.
  useEffect(() => {
    if (!covering) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCovering(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [covering]);

  const shortId = watermark.id.replace(/-/g, "").slice(0, 8).toUpperCase();

  return (
    <div
      ref={frameRef}
      data-fullscreen={full || undefined}
      className={`protected-frame isolate overflow-hidden bg-navy-950 ${
        covering ? "fixed inset-0 z-[100] rounded-none" : "relative rounded-2xl shadow-card [&:fullscreen]:rounded-none"
      }`}
      style={covering ? undefined : { aspectRatio: "16 / 9" }}
    >
      {children}

      {catchPlayerFullscreen && (
        <button
          type="button"
          onClick={toggle}
          aria-label={full ? labels.exitFullscreen : labels.fullscreen}
          title={full ? labels.exitFullscreen : labels.fullscreen}
          className="player-fullscreen-catch absolute bottom-0 right-0 z-20 h-12 w-12 cursor-pointer bg-transparent"
        />
      )}

      <div
        aria-hidden
        className="video-watermark-area pointer-events-none absolute z-10 overflow-hidden"
        style={box ? { left: box.left, top: box.top, width: box.width, height: box.height } : { inset: 0 }}
      >
        <div
          dir="ltr"
          className="video-watermark absolute max-w-full select-none whitespace-nowrap rounded bg-black/20 px-1.5 py-0.5 text-center font-mono leading-tight text-white/50 transition-opacity duration-1000"
          style={{
            left: `${spot.x}%`,
            top: `${spot.y}%`,
            transform: `translate(-${spot.x}%, 0)`,
            opacity: shown ? 1 : 0,
            textShadow: "0 1px 2px rgba(0,0,0,.6)",
            // Small on phones so it doesn't get in the way of the lesson.
            fontSize: full ? "clamp(9px, 1.2vw, 15px)" : "clamp(8px, 1.4vw, 11px)",
          }}
        >
          {watermark.email} · {shortId}
        </div>
      </div>

      {overlay}

      <button
        type="button"
        onClick={toggle}
        aria-label={full ? labels.exitFullscreen : labels.fullscreen}
        title={full ? labels.exitFullscreen : labels.fullscreen}
        className="video-fullscreen absolute end-2 top-2 z-20 flex h-9 w-9 items-center justify-center rounded-lg bg-black/45 text-white/90 opacity-80 transition hover:bg-black/70 hover:opacity-100 focus-visible:opacity-100"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="h-5 w-5" aria-hidden>
          {full ? (
            <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
          ) : (
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          )}
        </svg>
      </button>
    </div>
  );
}
