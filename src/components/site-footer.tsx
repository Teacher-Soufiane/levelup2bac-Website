import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).footer;
  return (
    <footer className="border-t border-line bg-paper-deep print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:px-6">
        <p>
          <span dir="ltr">© {new Date().getFullYear()} Level UP 2BAC</span> · {t.rights}
        </p>
        <nav aria-label={`${t.privacy} · ${t.terms}`} className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link href={`/${locale}/privacy`} className="hover:text-navy-900 hover:underline underline-offset-2">
            {t.privacy}
          </Link>
          <Link href={`/${locale}/terms`} className="hover:text-navy-900 hover:underline underline-offset-2">
            {t.terms}
          </Link>
          <div aria-hidden className="steps-motif h-5 w-14 opacity-80" />
        </nav>
      </div>
    </footer>
  );
}
