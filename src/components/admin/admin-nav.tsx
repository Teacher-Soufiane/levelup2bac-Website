"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ items }: { locale: string; items: { href: string; label: string }[] }) {
  const pathname = usePathname() ?? "";
  return (
    <nav className="admin-nav flex max-w-full overflow-x-auto whitespace-nowrap rounded-full border border-line bg-white p-1 text-sm">
      {items.map((item) => {
        const active = item.href.endsWith("/admin") ? pathname === item.href : pathname.startsWith(item.href) || (item.href.endsWith("/courses") && pathname.includes("/admin/lessons/"));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 font-medium transition ${active ? "bg-navy-800 text-white" : "text-muted hover:text-navy-800"}`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
