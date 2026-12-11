"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { ThemeToggle } from "@/components/theme-toggle";

type Neighbour = { id: string; title: string } | null;

const STORAGE_KEY = "lu2b-outline-open";

/**
 * Full-window course player: a collapsible course outline on the side, a thin
 * bar with previous / next, and the activity filling the rest of the window.
 * `fill` makes the activity area itself the full-size frame (for embeds), so
 * there is one scrollbar instead of a box inside the page.
 */
export function CoursePlayer({
  locale,
  outline,
  status,
  prev,
  next,
  fill,
  navBar = "top",
  back,
  labels,
  children,
}: {
  locale: string;
  /** The course path; null hides it (course setting). */
  outline: React.ReactNode | null;
  navBar?: "top" | "bottom" | "none";
  /** Where the bar's back link goes when the path is hidden. */
  back?: { href: string; label: string } | null;
  status?: React.ReactNode;
  prev: Neighbour;
  next: Neighbour;
  fill: boolean;
  labels: Dictionary["courses"]["player"];
  children: React.ReactNode;
}) {
  // Open on wide screens, closed on phones; the choice is remembered on wide screens.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the saved preference once after mount
    setOpen(Boolean(outline) && wide && saved !== "0");
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only whether there is a path matters, once
  }, []);

  function toggle() {
    setOpen((o) => {
      const next = !o;
      try {
        if (window.matchMedia("(min-width: 1024px)").matches) localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
      } catch {}
      return next;
    });
  }

  const navBtn = "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition";

  const prevLink = prev ? (
    <Link href={`/${locale}/lessons/${prev.id}`} title={prev.title} className={`player-prev ${navBtn} text-navy-900 hover:bg-paper`}>
      <span aria-hidden className="rtl:rotate-180">‹</span> <span className="max-sm:sr-only">{labels.previous}</span>
    </Link>
  ) : (
    <span className={`${navBtn} text-muted`} aria-disabled="true">
      <span aria-hidden className="rtl:rotate-180">‹</span> <span className="max-sm:sr-only">{labels.previous}</span>
    </span>
  );
  const nextLink = next ? (
    <Link href={`/${locale}/lessons/${next.id}`} title={next.title} className={`player-next ${navBtn} text-navy-900 hover:bg-paper`}>
      <span className="max-sm:sr-only">{labels.next}</span> <span aria-hidden className="rtl:rotate-180">›</span>
    </Link>
  ) : (
    <span className={`${navBtn} text-muted`} aria-disabled="true">
      <span className="max-sm:sr-only">{labels.next}</span> <span aria-hidden className="rtl:rotate-180">›</span>
    </span>
  );

  const bar = (
    <div className={`player-bar sticky z-20 flex h-12 shrink-0 items-center gap-2 border-line bg-white px-2 sm:px-3 lg:static ${navBar === "bottom" ? "bottom-0 border-t" : "top-0 border-b"}`} data-position={navBar}>
      {outline ? (
        <button
          onClick={toggle}
          aria-controls="course-outline"
          aria-expanded={open}
          title={open ? labels.hideOutline : labels.showOutline}
          className="outline-toggle flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-navy-900 hover:bg-paper"
        >
          <span className="sr-only">{open ? labels.hideOutline : labels.showOutline}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 transition ${open ? "" : "rotate-180"} rtl:-scale-x-100`} aria-hidden>
            <path d="M11 17 6 12l5-5M18 17l-5-5 5-5" />
          </svg>
        </button>
      ) : back ? (
        <Link href={back.href} title={back.label} className="player-back flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-navy-900 hover:bg-paper">
          <span aria-hidden className="inline-block text-lg rtl:rotate-180">←</span>
          <span className="sr-only">{back.label}</span>
        </Link>
      ) : (
        <span className="w-9" aria-hidden />
      )}
      <div className="flex min-w-0 flex-1 items-center justify-center gap-1 sm:gap-6">
        {navBar !== "none" && prevLink}
        {status}
        {navBar !== "none" && nextLink}
      </div>
      <ThemeToggle labels={{ dark: labels.darkMode, light: labels.lightMode }} />
    </div>
  );

  return (
    // Phones: the page itself scrolls, so the browser's pull-down-to-refresh works.
    // Wide screens (and full-size embeds): the activity scrolls inside a full-window frame.
    <div
      className={`course-player flex bg-paper ${fill ? "h-dvh" : "min-h-dvh lg:h-dvh"}`}
      data-outline={outline ? (open ? "open" : "closed") : "none"}
      data-fill={fill ? "" : undefined}
    >
      {/* Outline: side column on wide screens, drawer over the page on phones */}
      {outline && open && <button aria-label={labels.hideOutline} onClick={toggle} className="fixed inset-0 z-30 bg-navy-950/40 lg:hidden" />}
      {outline && (
        <aside
          id="course-outline"
          className={`player-outline fixed inset-y-0 start-0 z-40 flex w-[min(22rem,88vw)] flex-col border-e border-line bg-white shadow-xl transition-transform duration-200 lg:static lg:z-auto lg:shadow-none ${
            open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full lg:hidden"
          }`}
          inert={!open}
        >
          {outline}
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {navBar !== "bottom" && bar}
        <div className={`player-stage flex-1 ${fill ? "min-h-0 overflow-hidden" : "lg:min-h-0 lg:overflow-y-auto"}`}>{children}</div>
        {navBar === "bottom" && bar}
      </div>
    </div>
  );
}
