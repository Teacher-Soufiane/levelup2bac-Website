"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { libraryVideos } from "@/app/[locale]/admin/actions";
import { formatClock } from "@/lib/activities";
import type { LibraryVideo } from "@/lib/video/bunny";

type Labels = Dictionary["videoLibrary"];

/** Opens the Bunny video library and hands back the video the teacher clicks. */
export function LibraryPicker({ locale, current, onPick, labels }: { locale: string; current: string; onPick: (id: string) => void; labels: Labels }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<LibraryVideo[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!open) return;
    let stop = false;
    void libraryVideos({ locale, search: query }).then((res) => {
      if (stop) return;
      setFailed(!res);
      setItems(res?.items ?? []);
    });
    return () => {
      stop = true;
    };
  }, [open, query, locale]);

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="choose-from-library mt-3 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-navy-800 ring-1 ring-line hover:bg-paper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden>
          <path d="M4 6h16M4 12h10M4 18h7M17 14v6l4-3z" />
        </svg>
        {labels.choose}
      </button>
    );

  return (
    <div className="library-picker mt-3 rounded-2xl border border-line bg-paper p-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              setItems(null);
              setQuery(search);
            }
          }}
          placeholder={labels.search}
          aria-label={labels.search}
          className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-1.5 text-sm"
        />
        <button type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-1.5 text-sm font-medium text-navy-800 ring-1 ring-line hover:bg-white">
          {labels.close}
        </button>
      </div>
      <p className="mt-2 text-xs text-muted">{labels.pickHint}</p>
      {items === null ? (
        <p className="py-6 text-center text-sm text-muted">{labels.loading}</p>
      ) : failed ? (
        <p className="py-6 text-center text-sm text-crimson-700">{labels.unreachable}</p>
      ) : items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted">{query ? labels.noResults : labels.empty}</p>
      ) : (
        <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto">
          {items.map((v) => {
            const chosen = v.id === current;
            return (
              <li key={v.id}>
                <button
                  type="button"
                  onClick={() => onPick(v.id)}
                  data-video={v.id}
                  aria-pressed={chosen}
                  className={`pick-video flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-start transition ${chosen ? "bg-navy-800 text-white" : "hover:bg-white"}`}
                >
                  <span className="relative block aspect-video w-20 shrink-0 overflow-hidden rounded-md bg-navy-900">
                    {v.thumbnail && (
                      // eslint-disable-next-line @next/next/no-img-element -- Bunny CDN thumbnail
                      <img src={v.thumbnail} alt="" loading="lazy" className="h-full w-full object-cover" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold" dir="auto">
                      {v.title}
                    </span>
                    <span className={`block text-xs ${chosen ? "text-white/80" : "text-muted"}`}>
                      {chosen ? labels.chosen : v.state === "ready" ? (v.seconds ? <bdi dir="ltr">{formatClock(v.seconds)}</bdi> : labels.states.ready) : labels.states[v.state]}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
