"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { recordActivityTime } from "@/app/[locale]/lessons/actions";

const TICK_SECONDS = 15;

/**
 * For activities with no Bunny video and no quiz (text, PDF, audio, YouTube,
 * Wistia, listening pages...): while the page is open and visible, tells the
 * server every 15 s how long the student stayed. The server caps it by real
 * time and completes the activity once enough time is spent. Renders nothing.
 */
export function ActivityTimer({ lessonId }: { lessonId: string }) {
  const router = useRouter();
  const done = useRef(false);
  const visibleSince = useRef<number | null>(null);
  const pending = useRef(0);

  useEffect(() => {
    const now = () => Date.now() / 1000;
    const collect = () => {
      if (visibleSince.current !== null) {
        const t = now();
        pending.current += t - visibleSince.current;
        visibleSince.current = t;
      }
    };
    const send = async () => {
      collect();
      const seconds = Math.floor(pending.current);
      if (done.current || seconds < 1) return;
      pending.current -= seconds;
      const res = await recordActivityTime(lessonId, seconds);
      if (res.completed && !done.current) {
        done.current = true;
        router.refresh();
      }
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        visibleSince.current = now();
      } else {
        collect();
        visibleSince.current = null;
        void send();
      }
    };
    if (document.visibilityState === "visible") visibleSince.current = now();
    document.addEventListener("visibilitychange", onVisibility);
    const timer = window.setInterval(() => void send(), TICK_SECONDS * 1000);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [lessonId, router]);

  return null;
}
