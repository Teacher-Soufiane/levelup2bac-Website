"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { localeNames, locales, type Locale } from "@/i18n/config";

const short: Record<Locale, string> = { ar: "ع", fr: "FR", en: "EN" };

/**
 * One button showing the current language; tapping it opens a list with
 * the full language names, each a big tap target (easy on a phone).
 */
export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.split("/").slice(2).join("/");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="language-switcher relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        title={label}
        className="flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-line bg-white/70 px-3 text-sm font-semibold text-navy-800 transition hover:bg-navy-50"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
        </svg>
        <span lang={locale}>{short[locale]}</span>
      </button>
      {open && (
        <nav aria-label={label} className="language-menu absolute end-0 top-12 z-40 w-44 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-card">
          {locales.map((l) => (
            <Link
              key={l}
              href={`/${l}${rest ? `/${rest}` : ""}`}
              hrefLang={l}
              lang={l}
              dir={l === "ar" ? "rtl" : "ltr"}
              aria-current={l === locale ? "true" : undefined}
              onClick={() => setOpen(false)}
              className={`flex min-h-12 items-center justify-between gap-3 px-4 text-base font-medium transition-colors ${
                l === locale ? "bg-navy-50 text-navy-900" : "text-ink hover:bg-paper"
              }`}
            >
              {localeNames[l]}
              {l === locale && (
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 text-crimson-600" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              )}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
