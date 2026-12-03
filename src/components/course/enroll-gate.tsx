"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { LockGlyph } from "@/components/activity-icon";

/**
 * Locked activities on the course page are links marked data-enroll-gate.
 * Clicking one opens this card ("enroll to open it") instead of the activity.
 * Without JavaScript the link still scrolls to the enroll box.
 */
export function EnrollGate({ title, body, cta, href, closeLabel }: { title: string; body: string; cta: string | null; href: string; closeLabel: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[data-enroll-gate]");
      if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      ref.current?.showModal();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  const close = () => ref.current?.close();
  return (
    <dialog
      ref={ref}
      aria-labelledby="enroll-gate-title"
      className="enroll-gate m-auto w-[min(26rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border-0 bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="relative bg-navy-900 bg-[radial-gradient(circle_at_90%_0%,var(--color-crimson-600),transparent_55%)] px-6 pb-6 pt-8 text-center text-white">
        <button type="button" onClick={close} aria-label={closeLabel} className="absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white">
          ✕
        </button>
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold-400 text-navy-950 shadow-lg">
          <LockGlyph className="h-6 w-6" />
        </span>
        <h2 id="enroll-gate-title" className="mt-4 font-display text-2xl font-semibold">
          {title}
        </h2>
      </div>
      <div className="px-6 pb-6 pt-5 text-center">
        <p className="text-base text-ink">{body}</p>
        {cta && (
          <Link
            href={href}
            className="gate-enroll mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-crimson-600 px-6 py-3.5 text-lg font-bold text-white shadow-[0_10px_24px_-8px_rgba(170,13,26,0.6)] transition hover:bg-crimson-700"
          >
            {cta}
            <span aria-hidden className="inline-block rtl:rotate-180">
              →
            </span>
          </Link>
        )}
        <button type="button" onClick={close} className="mt-3 text-sm font-medium text-muted hover:text-navy-800">
          {closeLabel}
        </button>
      </div>
    </dialog>
  );
}
