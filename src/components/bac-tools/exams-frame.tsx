"use client";

import { useEffect, useRef } from "react";
import { EnrollGate } from "@/components/course/enroll-gate";

/**
 * The exam app in a full-height frame. When a student taps a locked exam
 * (2021 and later), the app sends "lu-exams-enroll" and we open the same
 * "enroll in the course" card as the locked course units.
 */
export function ExamsFrame({ src, title, gate }: { src: string; title: string; gate: { title: string; body: string; cta: string; href: string; close: string } }) {
  const trigger = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== "lu-exams-enroll") return;
      trigger.current?.click();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return (
    <>
      <iframe
        src={src}
        title={title}
        className="mt-5 block h-[calc(100dvh-4.5rem)] w-full overflow-hidden border-y border-line bg-[#edf4fa] sm:rounded-[var(--radius-card)] sm:border"
        allow="clipboard-write"
      />
      <a ref={trigger} href={gate.href} data-enroll-gate hidden aria-hidden tabIndex={-1} />
      <EnrollGate title={gate.title} body={gate.body} cta={gate.cta} href={gate.href} closeLabel={gate.close} />
    </>
  );
}
