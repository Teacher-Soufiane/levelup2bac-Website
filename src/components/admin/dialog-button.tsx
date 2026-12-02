"use client";

import { useRef, type ReactNode } from "react";

/** A button that opens a small modal holding the given content (a form, usually). */
export function DialogButton({
  label,
  title,
  closeLabel,
  className,
  icon,
  children,
}: {
  label: string;
  title: string;
  closeLabel: string;
  className: string;
  icon?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} onClick={() => ref.current?.showModal()}>
        {icon}
        {label}
      </button>
      <dialog
        ref={ref}
        aria-label={title}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="font-display text-xl font-semibold text-navy-900">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label={closeLabel} className="flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-paper hover:text-navy-900">
            ✕
          </button>
        </div>
        <div className="p-5">{children}</div>
      </dialog>
    </>
  );
}
