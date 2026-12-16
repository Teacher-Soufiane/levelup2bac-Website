import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile } from "@/lib/auth";
import { signOut } from "@/app/[locale]/(auth)/actions";
import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";
import { liveStrings } from "@/lib/live/strings";

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).nav;
  const profile = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href={`/${locale}`} className="flex items-center gap-2.5" aria-label={t.home}>
          <Image src="/brand/logo.png" alt="" width={40} height={40} priority className="brand-logo h-10 w-10" />
          <span className="hidden font-display text-lg font-semibold tracking-tight whitespace-nowrap text-navy-900 sm:inline" dir="ltr">
            Level UP <span className="text-crimson-600">2BAC</span>
          </span>
        </Link>

        <div className="ms-auto flex items-center gap-2 sm:gap-3">
          <Link
            href={`/${locale}/bac-tools`}
            aria-label={t.bacTools}
            data-tour="tools"
            className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-navy-800 hover:bg-navy-50 sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2"
          >
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 text-crimson-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="m15.5 8.5-2 5-5 2 2-5z" />
            </svg>
            <span className="hidden whitespace-nowrap sm:inline">{t.bacTools}</span>
          </Link>
          {profile && (
            <Link
              href={`/${locale}/live`}
              aria-label={liveStrings(locale).title}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-navy-800 hover:bg-navy-50 sm:flex sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2"
            >
              <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-crimson-600 ring-4 ring-crimson-600/20" />
              <span className="hidden whitespace-nowrap lg:inline">{liveStrings(locale).nav}</span>
            </Link>
          )}
          {profile && (
            <Link
              href={`/${locale}/games`}
              aria-label={t.gameZone}
              className="hidden h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-navy-800 hover:bg-navy-50 sm:flex sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2"
            >
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 text-crimson-600" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2.5" y="7" width="19" height="11" rx="5" />
                <path d="M7.5 10.5v4M5.5 12.5h4" />
                <circle cx="15.5" cy="11.5" r="0.9" fill="currentColor" />
                <circle cx="17.5" cy="13.8" r="0.9" fill="currentColor" />
              </svg>
              <span className="hidden whitespace-nowrap lg:inline">{t.gameZone}</span>
            </Link>
          )}
          <ThemeToggle labels={{ dark: t.darkMode, light: t.lightMode }} />
          <LanguageSwitcher locale={locale} label={t.language} />
          {profile ? (
            <>
              {profile.role === "admin" && (
                <Link
                  href={`/${locale}/admin`}
                  aria-label={t.admin}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium text-navy-800 hover:bg-navy-50 sm:h-auto sm:w-auto sm:px-3 sm:py-2"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z" />
                  </svg>
                  <span className="hidden sm:inline">{t.admin}</span>
                </Link>
              )}
              <Link
                href={`/${locale}/dashboard`}
                className="whitespace-nowrap rounded-full bg-navy-800 px-4 py-2 text-sm font-medium text-white hover:bg-navy-900"
              >
                {t.dashboard}
              </Link>
              <form action={signOut}>
                <input type="hidden" name="locale" value={locale} />
                <button
                  aria-label={t.logout}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-sm text-muted hover:text-crimson-600 sm:h-auto sm:w-auto sm:px-3 sm:py-2"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 sm:hidden rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 4H6a2 2 0 00-2 2v12a2 2 0 002 2h3M16 17l5-5-5-5M21 12H9" />
                  </svg>
                  <span className="hidden sm:inline">{t.logout}</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href={`/${locale}/login`}
                className="hidden rounded-full px-3 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50 sm:inline-block"
              >
                {t.login}
              </Link>
              <Link
                href={`/${locale}/signup`}
                className="whitespace-nowrap rounded-full bg-crimson-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-crimson-700"
              >
                {t.signup}
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
