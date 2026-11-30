import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).footer;
  return (
    <footer className="border-t border-line bg-paper-deep print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 text-sm text-muted sm:flex-row sm:items-center sm:px-6">
        <p>
          <span dir="ltr">© {new Date().getFullYear()} Level UP 2BAC</span> · {t.rights}
        </p>
        <div aria-hidden className="steps-motif h-5 w-14 opacity-80" />
      </div>
    </footer>
  );
}
