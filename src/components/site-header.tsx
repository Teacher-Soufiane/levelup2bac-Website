import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile } from "@/lib/auth";
import { signOut } from "@/app/[locale]/(auth)/actions";
import { LanguageSwitcher } from "./language-switcher";

export async function SiteHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).nav;
  const profile = await getCurrentProfile();

  return (
    <header className="sticky top-0 z-30 border-b border-line/80 bg-paper/85 backdrop-blur print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link href={`/${locale}`} className="flex items-center gap-2.5" aria-label={t.home}>
          <Image src="/brand/logo.png" alt="" width={40} height={40} priority className="h-10 w-10" />
          <span className="hidden font-display text-lg font-semibold tracking-tight whitespace-nowrap text-navy-900 sm:inline" dir="ltr">
            Level UP <span className="text-crimson-600">2BAC</span>
          </span>
        </Link>

        <div className="ms-auto flex items-center gap-2 sm:gap-3">
          <LanguageSwitcher locale={locale} label={t.language} />
          {profile ? (
            <>
              {profile.role === "admin" && (
                <Link
                  href={`/${locale}/admin`}
                  className="hidden rounded-full px-3 py-2 text-sm font-medium text-navy-800 hover:bg-navy-50 sm:inline-block"
                >
                  {t.admin}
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
                <button className="hidden rounded-full px-3 py-2 text-sm text-muted hover:text-crimson-600 sm:inline-block">
                  {t.logout}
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
