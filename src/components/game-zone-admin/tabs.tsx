"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type GzTab = { href: string; label: string; icon: string };

/** The Game Admin sections, as a bar that scrolls sideways on phones. */
export function GzTabs({ tabs, base }: { tabs: GzTab[]; base: string }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Game Admin sections" className="-mx-1 overflow-x-auto pb-1 [scrollbar-width:thin]">
      <ul className="flex min-w-max gap-1 px-1">
        {tabs.map((t) => {
          const active = t.href === base ? pathname === base : pathname === t.href || pathname.startsWith(`${t.href}/`);
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold whitespace-nowrap transition ${
                  active ? "bg-gold-400 text-navy-950 shadow-sm" : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span aria-hidden>{t.icon}</span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
