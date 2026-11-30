"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { completeLesson } from "@/app/[locale]/lessons/actions";

/** For lessons with no video and no quiz: the student marks them done. */
export function MarkComplete({ lessonId, label, compact = false }: { lessonId: string; label: string; compact?: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() =>
        start(async () => {
          await completeLesson(lessonId);
          router.refresh();
        })
      }
      className={`mark-complete inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-teal-700 font-semibold text-white transition hover:bg-teal-800 disabled:opacity-60 ${compact ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"}`}
    >
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden>
        <path d="M8.2 13.6 4.6 10l-1.4 1.4 5 5 9-9-1.4-1.4z" />
      </svg>
      {label}
    </button>
  );
}
