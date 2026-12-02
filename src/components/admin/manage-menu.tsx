"use client";

import { useEffect, useRef, useState } from "react";

export type ManageItem =
  | { kind: "dialog"; target: string; label: string; className: string; danger?: boolean }
  | { kind: "link"; href: string; label: string; className: string }
  | { kind: "submit"; form: string; label: string; className: string; danger?: boolean };

export type ManageGroup = { title: string; items: ManageItem[]; note?: string };

/** The "Manage user" dropdown: grouped actions that open dialogs, links or small forms. */
export function ManageMenu({ label, groups }: { label: string; groups: ManageGroup[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const itemClass = (danger?: boolean) =>
    `flex w-full items-center rounded-lg px-3 py-2 text-start text-sm font-medium transition ${
      danger ? "text-crimson-700 hover:bg-crimson-50" : "text-navy-900 hover:bg-paper"
    }`;

  return (
    <div ref={box} className="manage-menu relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="manage-button inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-4 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-navy-800"
      >
        {label}
        <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
          <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
        </svg>
      </button>
      {open && (
        <div
          role="menu"
          className="manage-dropdown absolute start-0 z-30 mt-2 max-h-[70vh] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-2xl"
        >
          {groups.filter((g) => g.items.length || g.note).map((g, gi) => (
            <div key={g.title} className={gi ? "mt-1 border-t border-line pt-1" : ""}>
              <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide text-muted">{g.title}</p>
              {g.items.map((it) =>
                it.kind === "link" ? (
                  <a key={it.label} role="menuitem" href={it.href} className={`${itemClass()} ${it.className}`} onClick={() => setOpen(false)}>
                    {it.label}
                  </a>
                ) : it.kind === "submit" ? (
                  <button key={it.label} role="menuitem" type="button" className={`${itemClass(it.danger)} ${it.className}`} onClick={() => {
                    (document.getElementById(it.form) as HTMLFormElement | null)?.requestSubmit();
                    setOpen(false);
                  }}>
                    {it.label}
                  </button>
                ) : (
                  <button
                    key={it.label}
                    role="menuitem"
                    type="button"
                    className={`${itemClass(it.danger)} ${it.className}`}
                    onClick={() => {
                      setOpen(false);
                      (document.getElementById(it.target) as HTMLDialogElement | null)?.showModal();
                    }}
                  >
                    {it.label}
                  </button>
                ),
              )}
              {g.note && <p className="px-3 py-2 text-xs text-muted">{g.note}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A confirmation field: the button stays disabled until the exact email is typed. */
export function TypeToConfirm({ expected, label, button }: { expected: string; label: string; button: string }) {
  const [typed, setTyped] = useState("");
  const ok = typed.trim().toLowerCase() === expected.toLowerCase();
  return (
    <>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-navy-900">
          {label}: <span dir="ltr" className="font-semibold">{expected}</span>
        </span>
        <input
          name="confirm"
          dir="ltr"
          autoComplete="off"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className="w-full rounded-xl border border-line bg-white px-3 py-2 text-sm focus:border-navy-700 focus:outline-none"
        />
      </label>
      <button disabled={!ok} className="confirm-danger mt-4 rounded-full bg-crimson-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-crimson-700 disabled:cursor-not-allowed disabled:opacity-40">
        {button}
      </button>
    </>
  );
}
