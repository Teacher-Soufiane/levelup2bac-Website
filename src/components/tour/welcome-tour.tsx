"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { TourStep, TourText } from "@/lib/tour/strings";

export type TourStepView = TourText & {
  key: TourStep;
  /** Main link of the step ("Open"), and for the offer a second one (enroll). */
  href?: string;
  enrollHref?: string;
};

type Labels = {
  replay: string;
  replayLabel: string;
  next: string;
  back: string;
  skip: string;
  done: string;
  open: string;
  tryFree: string;
  enroll: string;
  stepOf: string; // "{n}/{of}" pattern, e.g. "الخطوة {n} من {of}"
};

type Rect = { top: number; left: number; width: number; height: number };

const SEEN_KEY = "lu_tour_seen";
const PAD = 8;

function read(k: string) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function write(k: string, v: string) {
  try {
    localStorage.setItem(k, v);
  } catch {
    // Private mode: the tour may show again, nothing breaks.
  }
}

/** The first element on screen marked data-tour="… key …" (hidden ones, e.g. phone-only, are skipped). */
function targetOf(key: TourStep): HTMLElement | null {
  const all = document.querySelectorAll<HTMLElement>(`[data-tour~="${key}"]`);
  for (const el of all) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

function sameRect(a: Rect | null, b: Rect | null) {
  if (!a || !b) return a === b;
  return Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;
}

/**
 * The welcome tour: a few steps, each lighting up one part of the page
 * (an element marked data-tour="key") with a short card, Next / Back / Skip.
 * Opens by itself once per device (and per tour version) when autoStart is
 * set, and again any time from the small "? Tour" button.
 */
export function WelcomeTour({
  steps,
  heading,
  labels,
  autoStart,
  version,
}: {
  steps: TourStepView[];
  heading: string;
  labels: Labels;
  autoStart: boolean;
  version: number;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [lit, setLit] = useState<{ key: TourStep; rect: Rect } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback(() => {
    openerRef.current = document.activeElement as HTMLElement | null;
    write(SEEN_KEY, String(version));
    setIndex(0);
  }, [version]);

  const close = useCallback(() => {
    setIndex(null);
    setLit(null);
    openerRef.current?.focus?.();
  }, []);

  // Once per device, and again when the teacher asks to (new version). ?tour=1 always opens it (admin preview).
  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("tour") === "1";
    if (!forced && (!autoStart || read(SEEN_KEY) === String(version))) return;
    const t = window.setTimeout(open, forced ? 300 : 900);
    return () => window.clearTimeout(t);
  }, [autoStart, version, open]);

  const step = index === null ? null : steps[index];
  const rect = step && lit?.key === step.key ? lit.rect : null;

  // Bring the step's part of the page into view, then follow it while scrolling / resizing.
  useEffect(() => {
    if (!step) return;
    const el = targetOf(step.key);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const r = el.getBoundingClientRect();
    const fits = r.top >= 72 && r.bottom <= window.innerHeight - 220;
    if (!fits) el.scrollIntoView({ block: r.height > window.innerHeight * 0.5 ? "start" : "center", behavior: reduce ? "auto" : "smooth" });
    let frame = 0;
    let last: Rect | null = null;
    const tick = () => {
      const b = el.getBoundingClientRect();
      const next = { top: b.top - PAD, left: b.left - PAD, width: b.width + PAD * 2, height: b.height + PAD * 2 };
      if (!sameRect(last, next)) {
        last = next;
        setLit({ key: step.key, rect: next });
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  // Keyboard: Esc skips, arrows move; focus stays on the card.
  useEffect(() => {
    if (index === null) return;
    nextRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab" && cardRef.current) {
        const items = cardRef.current.querySelectorAll<HTMLElement>("a[href], button");
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, close]);

  const isLast = index !== null && index === steps.length - 1;
  const go = (d: 1 | -1) => {
    if (index === null) return;
    if (d === 1 && isLast) return close();
    setIndex(Math.max(0, Math.min(steps.length - 1, index + d)));
  };

  // The card sits below the lit-up part when that part is in the top half of the screen, above it otherwise.
  const vh = typeof window === "undefined" ? 800 : window.innerHeight;
  const cardAtBottom = !rect || rect.top + rect.height / 2 < vh / 2;
  const cardStyle: React.CSSProperties = !rect
    ? { top: "50%", transform: "translateY(-50%)" }
    : cardAtBottom
      ? { bottom: 16 }
      : { top: 16 };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label={labels.replayLabel}
        title={labels.replayLabel}
        className="tour-replay inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1 text-sm font-semibold text-navy-800 shadow-sm transition hover:border-navy-700 hover:bg-navy-50"
      >
        <span aria-hidden className="flex h-5 w-5 items-center justify-center rounded-full bg-crimson-600 text-xs font-black text-white">
          ?
        </span>
        {labels.replay}
      </button>

      {step && index !== null && (
        <div className="welcome-tour fixed inset-0 z-[60]">
          {/* Dark veil with a hole around the part of the page this step is about. */}
          {rect ? (
            <div
              aria-hidden
              className="pointer-events-none fixed rounded-2xl transition-all duration-300 motion-reduce:transition-none"
              style={{ ...rect, boxShadow: "0 0 0 4px #f1c956, 0 0 24px 6px rgba(241, 201, 86, 0.55), 0 0 0 9999px rgba(10, 26, 71, 0.74)" }}
            />
          ) : (
            <div aria-hidden className="pointer-events-none fixed inset-0 bg-navy-950/70" />
          )}
          {/* Catches taps on the page behind, so the student stays in the tour. */}
          <div aria-hidden className="fixed inset-0" />

          <div
            ref={cardRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="tour-title"
            aria-describedby="tour-body"
            className="fixed inset-x-3 mx-auto max-w-md"
            style={cardStyle}
          >
            <div key={step.key} className="tour-card rounded-3xl border border-line bg-white p-5 shadow-2xl">
              <div className="flex items-center gap-3">
                <p className="text-xs font-semibold text-crimson-600">{labels.stepOf.replace("{n}", String(index + 1)).replace("{of}", String(steps.length))}</p>
                <button type="button" onClick={close} className="ms-auto rounded-full px-2 py-1 text-xs font-semibold text-muted hover:bg-navy-50 hover:text-navy-900">
                  {labels.skip}
                </button>
              </div>
              {index === 0 && <p className="mt-1 text-sm font-semibold text-navy-700">{heading}</p>}
              <h2 id="tour-title" className="mt-2 font-display text-xl font-semibold text-navy-900" dir="auto">
                {step.title}
              </h2>
              <p id="tour-body" className="mt-1.5 text-[15px] leading-relaxed text-ink" dir="auto">
                {step.body}
              </p>

              {step.key === "offer" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {step.enrollHref && (
                    <Link href={step.enrollHref} onClick={close} className="rounded-full bg-crimson-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-crimson-700">
                      {labels.enroll}
                    </Link>
                  )}
                  {step.href && (
                    <Link href={step.href} onClick={close} className="rounded-full border border-navy-800 px-4 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50">
                      {labels.tryFree}
                    </Link>
                  )}
                </div>
              ) : (
                step.href && (
                  <Link href={step.href} onClick={close} className="mt-3 inline-block text-sm font-semibold text-navy-800 underline-offset-4 hover:underline">
                    {labels.open} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
                  </Link>
                )
              )}

              {/* Dots + Back / Next. Next stays on the right in every language (teacher's rule). */}
              <div className="mt-4 flex items-center gap-3">
                <div className="flex gap-1.5" aria-hidden>
                  {steps.map((s, i) => (
                    <span key={s.key} className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-crimson-600" : i < index ? "w-2 bg-navy-700" : "w-2 bg-line"}`} />
                  ))}
                </div>
                <div className="ms-auto flex items-center gap-2" dir="ltr">
                  {index > 0 && (
                    <button type="button" onClick={() => go(-1)} className="rounded-full px-3 py-2 text-sm font-semibold text-navy-800 hover:bg-navy-50">
                      {labels.back}
                    </button>
                  )}
                  <button
                    ref={nextRef}
                    type="button"
                    onClick={() => go(1)}
                    className="rounded-full bg-navy-800 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-navy-900"
                  >
                    {isLast ? labels.done : labels.next}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
