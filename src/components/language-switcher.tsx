"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeNames, locales, type Locale } from "@/i18n/config";

export function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() ?? `/${locale}`;
  const rest = pathname.split("/").slice(2).join("/");

  return (
    <nav aria-label={label} className="flex items-center rounded-full border border-line bg-white/70 p-0.5 text-xs">
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest ? `/${rest}` : ""}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          title={localeNames[l]}
          className={`rounded-full px-2.5 py-1 font-medium uppercase transition-colors ${
            l === locale ? "bg-navy-800 text-white" : "text-muted hover:text-navy-800"
          }`}
        >
          {l === "ar" ? "ع" : l}
        </Link>
      ))}
    </nav>
  );
}
