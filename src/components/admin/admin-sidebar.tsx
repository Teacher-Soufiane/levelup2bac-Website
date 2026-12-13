"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export type SidebarItem = { href: string; label: string };
export type SidebarGroup = { key: string; label: string; icon: string; items: SidebarItem[] };

/** Path + hash of a link, with the query string ignored unless the link has one. */
function isActive(href: string, pathname: string, search: string, hash: string) {
  const [pathAndQuery, linkHash = ""] = href.split("#");
  const [path, query = ""] = pathAndQuery.split("?");
  if (query) return pathname === path && search.includes(query);
  if (linkHash) return pathname === path && hash === `#${linkHash}`;
  return pathname === path;
}

/** Which group a page belongs to: exact link match first, then the longest path prefix. */
function activeGroup(groups: SidebarGroup[], pathname: string) {
  let best: { key: string; len: number } | null = null;
  for (const g of groups)
    for (const it of g.items) {
      const path = it.href.split(/[?#]/)[0];
      const matches = pathname === path || (pathname.startsWith(`${path}/`) && path.split("/").length > 3);
      if (matches && (!best || path.length > best.len)) best = { key: g.key, len: path.length };
    }
  return best?.key ?? null;
}

function Nav({ groups, title, onNavigate }: { groups: SidebarGroup[]; title: string; onNavigate?: () => void }) {
  const pathname = usePathname() ?? "";
  const search = useSearchParams()?.toString() ?? "";
  const [hash, setHash] = useState("");
  const current = activeGroup(groups, pathname);
  // Lesson editor pages belong to Courses.
  const currentKey = current ?? (pathname.includes("/admin/lessons/") ? "courses" : null);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [pathname]);

  return (
    <nav aria-label={title} className="admin-sidebar-nav text-sm">
      <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-widest text-crimson-600">{title}</p>
      <ul className="space-y-1">
        {groups.map((g) => {
          const single = g.items.length === 1;
          const groupActive = currentKey === g.key;
          const expanded = open[g.key] ?? groupActive;
          const icon = (
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={g.icon} />
            </svg>
          );
          const rowClass = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-semibold transition ${
            groupActive ? "text-navy-900" : "text-muted hover:bg-white hover:text-navy-900"
          }`;
          if (single) {
            const it = g.items[0];
            const active = isActive(it.href, pathname, search, hash) || (groupActive && !g.items.some((x) => x.href.includes("#")));
            return (
              <li key={g.key}>
                <Link
                  href={it.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`sidebar-${g.key} ${rowClass} ${active ? "bg-navy-800 !text-white shadow-sm hover:bg-navy-800" : ""}`}
                >
                  {icon}
                  {g.label}
                </Link>
              </li>
            );
          }
          return (
            <li key={g.key}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen((o) => ({ ...o, [g.key]: !expanded }))}
                className={`sidebar-${g.key} ${rowClass} ${groupActive ? "bg-white shadow-sm" : ""}`}
              >
                {icon}
                <span className="flex-1 text-start">{g.label}</span>
                <svg viewBox="0 0 20 20" className={`h-4 w-4 transition ${expanded ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
                  <path d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4z" />
                </svg>
              </button>
              {expanded && (
                <ul className="ms-[1.35rem] mt-1 space-y-0.5 border-s-2 border-line ps-3">
                  {g.items.map((it) => {
                    // A page with no matching anchor: highlight the link that shares the longest part of its path
                    // (the first one when several share it).
                    const fallback = g.items.reduce<SidebarGroup["items"][number] | undefined>((best, x) => {
                      const p = x.href.split(/[?#]/)[0];
                      return pathname.startsWith(p) && (!best || p.length > best.href.split(/[?#]/)[0].length) ? x : best;
                    }, undefined);
                    const active = isActive(it.href, pathname, search, hash) || (groupActive && !hash && !search && it === fallback);
                    return (
                      <li key={it.href}>
                        <Link
                          href={it.href}
                          onClick={() => {
                            const h = it.href.split("#")[1];
                            setHash(h ? `#${h}` : "");
                            onNavigate?.();
                          }}
                          aria-current={active ? "page" : undefined}
                          className={`-ms-[calc(0.75rem+2px)] block rounded-e-lg border-s-2 py-1.5 ps-3 pe-2 transition ${
                            active ? "border-crimson-600 bg-crimson-50/60 font-semibold text-navy-900" : "border-transparent text-muted hover:text-navy-900"
                          }`}
                        >
                          {it.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Admin navigation: a sticky column on computers, a drawer behind a Menu button on phones. */
export function AdminSidebar({ groups, title, menuLabel, closeLabel }: { groups: SidebarGroup[]; title: string; menuLabel: string; closeLabel: string }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  return (
    <>
      <aside className="admin-sidebar sticky top-20 hidden max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-[var(--radius-card)] border border-line bg-paper-deep/60 p-3 lg:block">
        <Nav groups={groups} title={title} />
      </aside>

      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => drawer.current?.showModal()}
          className="admin-menu-button inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-navy-900 shadow-sm"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
          {menuLabel}
        </button>
        <dialog
          ref={drawer}
          aria-label={title}
          className="admin-drawer m-0 h-dvh max-h-none w-[min(20rem,85vw)] border-e border-line bg-paper p-0 shadow-2xl backdrop:bg-navy-950/50 backdrop:backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === drawer.current) close();
          }}
        >
          <div className="flex justify-end p-2">
            <button type="button" onClick={close} aria-label={closeLabel} className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-white hover:text-navy-900">
              ✕
            </button>
          </div>
          <div className="px-3 pb-6">
            <Nav groups={groups} title={title} onNavigate={close} />
          </div>
        </dialog>
      </div>
    </>
  );
}
