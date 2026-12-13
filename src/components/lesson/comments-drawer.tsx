"use client";

import { useEffect, useState } from "react";
import type { LessonComment } from "@/lib/comments/data";
import type { CommentStrings } from "@/lib/comments/strings";
import { ChatIcon, LessonComments } from "./lesson-comments";

/**
 * For activities that fill the whole player (listening quizzes, PDFs…), where
 * there is no room under the lesson: a button in the player bar opens the
 * questions in a panel (bottom sheet on phones, side panel on wide screens).
 */
export function CommentsDrawer(props: { lessonId: string; locale: string; initial: LessonComment[]; isAdmin: boolean; labels: CommentStrings }) {
  const [open, setOpen] = useState(false);
  const count = props.initial.filter((c) => !c.parent_id).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title={props.labels.title}
        aria-label={props.labels.title}
        className="comments-open relative flex h-9 w-9 items-center justify-center rounded-lg text-navy-900 hover:bg-paper"
      >
        <ChatIcon className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute -end-0.5 -top-0.5 min-w-4 rounded-full bg-crimson-600 px-1 text-center text-[10px] font-bold leading-4 text-white">{count}</span>
        )}
      </button>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={props.labels.title}>
          <button type="button" aria-label={props.labels.close} onClick={() => setOpen(false)} className="absolute inset-0 bg-navy-950/40" />
          <div className="comments-panel absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-paper shadow-2xl lg:inset-y-0 lg:end-0 lg:start-auto lg:max-h-none lg:w-[30rem] lg:rounded-none">
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="mx-auto h-1.5 w-10 rounded-full bg-line lg:hidden" aria-hidden />
              <button type="button" onClick={() => setOpen(false)} className="absolute end-3 top-2 rounded-full px-3 py-1 text-sm font-semibold text-muted hover:text-navy-900">
                ✕ <span className="sr-only">{props.labels.close}</span>
              </button>
            </div>
            <div className="overflow-y-auto overscroll-contain p-3 sm:p-4">
              <LessonComments {...props} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
