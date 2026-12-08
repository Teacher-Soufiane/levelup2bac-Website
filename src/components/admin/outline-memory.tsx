"use client";

import { useEffect } from "react";

const key = (subjectId: string) => `outline-last:${subjectId}`;

/** On an activity's editor: remember it, so the course outline reopens at it. */
export function RememberActivity({ subjectId, lessonId, unitId }: { subjectId: string; lessonId: string; unitId: string }) {
  useEffect(() => {
    try {
      sessionStorage.setItem(key(subjectId), JSON.stringify({ lessonId, unitId }));
    } catch {}
  }, [subjectId, lessonId, unitId]);
  return null;
}

/**
 * On the course outline: scroll back to the activity the teacher last opened
 * (or its unit if it was deleted), instead of starting again at unit 1.
 */
export function OutlineMemory({ subjectId }: { subjectId: string }) {
  useEffect(() => {
    let saved: { lessonId?: string; unitId?: string } | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(key(subjectId)) ?? "null");
    } catch {}
    const fromHash = decodeURIComponent(location.hash.slice(1));
    const target =
      (fromHash && document.getElementById(fromHash)) ||
      (saved?.lessonId && document.getElementById(`activity-${saved.lessonId}`)) ||
      (saved?.unitId && document.getElementById(`unit-${saved.unitId}`)) ||
      null;
    if (!target) return;
    // Wait one frame so the page has its final layout.
    requestAnimationFrame(() => {
      target.scrollIntoView({ block: "center" });
      if (target.classList.contains("activity-row")) {
        target.classList.add("outline-last");
        setTimeout(() => target.classList.remove("outline-last"), 2500);
      }
    });
  }, [subjectId]);
  return null;
}
