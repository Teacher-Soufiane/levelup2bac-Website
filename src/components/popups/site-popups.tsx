"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { pageOfPath, popupShowsOn, type ActivePopup } from "@/lib/popups/shared";
import { PopupCard } from "./popup-card";

type Labels = { close: string; copy: string; copied: string; couponLabel: string };

/** Popups of this site language, fetched once per visit (kept while the student moves between pages). */
let cache: { locale: string; popups: Promise<ActivePopup[]> } | null = null;

function loadPopups(locale: string): Promise<ActivePopup[]> {
  if (cache?.locale === locale) return cache.popups;
  const popups = Promise.resolve(createClient().rpc("site_popups_active", { target_locale: locale }))
    .then(({ data, error }) => (error ? [] : ((data ?? []) as ActivePopup[])))
    .catch(() => []);
  cache = { locale, popups };
  return popups;
}

/** Counts a view or a click (the query only runs once it is awaited, hence .then). */
function track(id: string, what: "view" | "click") {
  createClient()
    .rpc("site_popup_track", { target_popup: id, what })
    .then(
      () => undefined,
      () => undefined,
    );
}

const key = (p: ActivePopup) => `lu_popup_${p.id}`;
const today = () => new Date().toISOString().slice(0, 10);

function read(storage: Storage, k: string) {
  try {
    return storage.getItem(k);
  } catch {
    return null;
  }
}
function write(storage: Storage, k: string, v: string) {
  try {
    storage.setItem(k, v);
  } catch {
    // Private mode or full storage: the popup may show again, nothing breaks.
  }
}

/** Whether this device already saw this version of the popup often enough. */
function alreadySeen(p: ActivePopup) {
  if (p.frequency === "always") return false;
  if (p.frequency === "session") return read(sessionStorage, key(p)) === String(p.version);
  const saved = read(localStorage, key(p));
  if (!saved) return false;
  const [version, day] = saved.split("|");
  if (version !== String(p.version)) return false;
  return p.frequency === "once" || day === today();
}

function markSeen(p: ActivePopup) {
  if (p.frequency === "session") write(sessionStorage, key(p), String(p.version));
  else if (p.frequency !== "always") write(localStorage, key(p), `${p.version}|${today()}`);
}

/**
 * Shows at most one popup per page: the first one (in the teacher's order) that
 * is meant for this page and wasn't seen yet, at the moment the teacher chose.
 */
export function SitePopups({ locale, labels }: { locale: string; labels: Labels }) {
  const pathname = usePathname();
  // The popup on screen, with the page it belongs to (a new page starts empty).
  const [shown, setShown] = useState<{ popup: ActivePopup; path: string } | null>(null);
  const shownRef = useRef<ActivePopup | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !pageOfPath(pathname)) return;
    let cancelled = false;
    shownRef.current = null;
    const cleanups: (() => void)[] = [];

    const show = (p: ActivePopup) => {
      if (cancelled || shownRef.current) return;
      cleanups.forEach((c) => c());
      shownRef.current = p;
      setShown({ popup: p, path: pathname });
      markSeen(p);
      track(p.id, "view");
    };

    const after = (ms: number, p: ActivePopup) => {
      const t = window.setTimeout(() => show(p), ms);
      cleanups.push(() => window.clearTimeout(t));
    };

    const arm = (p: ActivePopup) => {
      if (p.trigger === "load") return after(700, p);
      if (p.trigger === "delay") return after(Math.max(0.7, p.delay_seconds) * 1000, p);
      if (p.trigger === "scroll") {
        const onScroll = () => {
          const room = document.documentElement.scrollHeight - window.innerHeight;
          if (room <= 0 || window.scrollY / room >= 0.5) show(p);
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => window.removeEventListener("scroll", onScroll));
        // A short page that can't scroll: show it after a moment instead.
        after(document.documentElement.scrollHeight - window.innerHeight < 200 ? 8000 : 120000, p);
        return;
      }
      // Exit intent. With a mouse: when it leaves through the top of the window.
      const onLeave = (e: MouseEvent) => {
        if (!e.relatedTarget && e.clientY <= 8) show(p);
      };
      document.addEventListener("mouseout", onLeave);
      cleanups.push(() => document.removeEventListener("mouseout", onLeave));
      if (window.matchMedia("(hover: none)").matches) {
        // Phones: a quick swipe back up after reading, or 20 seconds.
        let lastY = window.scrollY;
        let lastT = Date.now();
        const onScroll = () => {
          const y = window.scrollY;
          const now = Date.now();
          if (lastY > 400 && lastY - y > 120 && now - lastT < 350) show(p);
          if (now - lastT > 350 || y > lastY) {
            lastY = y;
            lastT = now;
          }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        cleanups.push(() => window.removeEventListener("scroll", onScroll));
        after(20000, p);
      }
    };

    loadPopups(locale).then((popups) => {
      if (cancelled || shownRef.current) return;
      // Start every candidate's trigger; the first to fire wins, the others stop.
      popups.filter((p) => popupShowsOn(p.pages, pathname) && !alreadySeen(p)).forEach(arm);
    });

    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
    };
  }, [locale, pathname]);

  const close = useCallback(() => setShown(null), []);
  const clicked = useCallback(() => {
    if (shownRef.current) track(shownRef.current.id, "click");
  }, []);

  if (!shown || shown.path !== pathname) return null;
  return <PopupCard popup={shown.popup} labels={labels} onClose={close} onClick={clicked} />;
}
