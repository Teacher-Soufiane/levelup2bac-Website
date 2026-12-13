"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { STATUS_INFO, type QStatus } from "@/lib/game-zone/admin";

/* Game Admin look: navy surfaces, cobalt actions, yellow highlights. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-[#2f5bea] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2449c4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f5bea] disabled:cursor-not-allowed disabled:opacity-50",
  secondary:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-navy-100 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 transition hover:border-[#2f5bea] hover:text-[#2f5bea] disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-navy-800 transition hover:bg-navy-50 disabled:opacity-50",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-xl border border-crimson-600/30 bg-white px-4 py-2.5 text-sm font-semibold text-crimson-700 transition hover:bg-crimson-50 disabled:opacity-50",
  dangerSolid:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-crimson-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-700 disabled:opacity-50",
  yellow:
    "inline-flex items-center justify-center gap-2 rounded-xl bg-gold-400 px-4 py-2.5 text-sm font-bold text-navy-950 shadow-sm transition hover:bg-gold-300 disabled:opacity-50",
};
export const input =
  "w-full rounded-xl border border-navy-100 bg-white px-3 py-2.5 text-sm text-ink shadow-[inset_0_1px_0_rgba(0,0,0,0.02)] outline-none transition placeholder:text-muted/70 focus:border-[#2f5bea] focus:ring-2 focus:ring-[#2f5bea]/20 disabled:bg-navy-50";
export const label = "mb-1.5 block text-sm font-semibold text-navy-900";

export function Card({ children, className = "", ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-2xl border border-navy-100 bg-white p-5 shadow-[0_1px_2px_rgba(14,35,96,0.05)] ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function PageHead({ title, lead, actions }: { title: string; lead?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-semibold text-navy-900 sm:text-3xl">{title}</h2>
        {lead && <p className="mt-1 max-w-2xl text-sm text-muted">{lead}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatusPill({ status }: { status: QStatus }) {
  const s = STATUS_INFO[status];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${s.cls}`}>{s.label}</span>;
}

export function Pill({ children, tone = "navy" }: { children: React.ReactNode; tone?: "navy" | "cobalt" | "gold" | "red" | "green" }) {
  const cls = {
    navy: "bg-navy-50 text-navy-800 ring-navy-100",
    cobalt: "bg-[#eef2ff] text-[#2449c4] ring-[#d6defd]",
    gold: "bg-gold-100 text-amber-800 ring-gold-300",
    red: "bg-crimson-50 text-crimson-700 ring-crimson-600/20",
    green: "bg-teal-50 text-teal-800 ring-teal-200",
  }[tone];
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${cls}`}>{children}</span>;
}

export function EmptyState({ icon = "🗂️", title, children, action }: { icon?: string; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-navy-100 bg-navy-50/40 px-6 py-12 text-center">
      <div className="text-4xl" aria-hidden>
        {icon}
      </div>
      <p className="mt-3 font-semibold text-navy-900">{title}</p>
      {children && <div className="mx-auto mt-1 max-w-md text-sm text-muted">{children}</div>}
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export function ErrorBox({ children }: { children: React.ReactNode }) {
  return (
    <div role="alert" className="rounded-xl border border-crimson-600/25 bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
      {children}
    </div>
  );
}

/* --- Toasts ------------------------------------------------------------------ */

type Toast = { id: number; tone: "ok" | "error" | "info"; text: string };
const ToastCtx = createContext<(tone: Toast["tone"], text: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);
  const push = useCallback((tone: Toast["tone"], text: string) => {
    const id = next.current++;
    setToasts((t) => [...t.slice(-3), { id, tone, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), tone === "error" ? 8000 : 3500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:items-end sm:pe-6">
        {toasts.map((t) => (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className={`pointer-events-auto flex max-w-md items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-lg ring-1 ${
              t.tone === "ok"
                ? "bg-navy-900 text-white ring-navy-800"
                : t.tone === "error"
                  ? "bg-crimson-600 text-white ring-crimson-700"
                  : "bg-white text-navy-900 ring-navy-100"
            }`}
          >
            <span aria-hidden>{t.tone === "ok" ? "✓" : t.tone === "error" ? "!" : "i"}</span>
            <span>{t.text}</span>
            <button
              type="button"
              className="ms-2 opacity-70 hover:opacity-100"
              aria-label="Dismiss"
              onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

/* --- Confirm dialog ---------------------------------------------------------- */

type ConfirmOpts = { title: string; body?: React.ReactNode; confirm?: string; danger?: boolean };
type Pending = ConfirmOpts & { resolve: (ok: boolean) => void };
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);
/** `await confirm({title, body})` → true when the teacher confirms. */
export const useConfirm = () => useContext(ConfirmCtx);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const ask = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setPending({ ...o, resolve })), []);
  useEffect(() => {
    if (pending && !ref.current?.open) ref.current?.showModal();
  }, [pending]);
  const close = (ok: boolean) => {
    pending?.resolve(ok);
    ref.current?.close();
    setPending(null);
  };
  return (
    <ConfirmCtx.Provider value={ask}>
      {children}
      <dialog
        ref={ref}
        onCancel={(e) => {
          e.preventDefault();
          close(false);
        }}
        className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-2xl p-0 shadow-2xl backdrop:bg-navy-950/50"
      >
        {pending && (
          <div className="p-6">
            <h3 className="text-lg font-semibold text-navy-900">{pending.title}</h3>
            {pending.body && <div className="mt-2 text-sm text-muted">{pending.body}</div>}
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className={btn.secondary} onClick={() => close(false)}>
                Cancel
              </button>
              <button type="button" autoFocus className={pending.danger ? btn.dangerSolid : btn.primary} onClick={() => close(true)}>
                {pending.confirm ?? "Confirm"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmCtx.Provider>
  );
}
