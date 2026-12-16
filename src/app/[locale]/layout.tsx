import type { Metadata, Viewport } from "next";
import { Fraunces, Readex_Pro } from "next/font/google";
import { notFound } from "next/navigation";
import { dir, isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { publicSiteUrl } from "@/lib/site-url";
import { themeScript } from "@/components/theme-toggle";
import { SitePopups } from "@/components/popups/site-popups";
import { popupStrings } from "@/lib/popups/strings";
import "../globals.css";

const readex = Readex_Pro({
  subsets: ["latin", "arabic"],
  variable: "--font-readex",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
  axes: ["SOFT", "opsz"],
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale).meta;
  return {
    title: { default: t.title, template: `%s · ${t.title}` },
    description: t.description,
    metadataBase: new URL(publicSiteUrl()),
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
    openGraph: {
      type: "website",
      siteName: "Level UP 2BAC",
      title: t.title,
      description: t.description,
      locale: locale === "ar" ? "ar_MA" : locale === "fr" ? "fr_MA" : "en_US",
      images: [{ url: "/brand/logo.png", width: 500, height: 500, alt: "Level UP 2BAC" }],
    },
    twitter: { card: "summary", title: t.title, description: t.description, images: ["/brand/logo.png"] },
  };
}

export const viewport: Viewport = {
  themeColor: "#112c73",
};

function popupLabels(locale: Parameters<typeof popupStrings>[0]) {
  const t = popupStrings(locale);
  return { close: t.close, copy: t.copy, copied: t.copied, couponLabel: t.couponLabel };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    <html lang={locale} dir={dir(locale)} className={`${readex.variable} ${fraunces.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-full bg-navy-800 px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-50"
        >
          {getDictionary(locale).nav.skip}
        </a>
        <SiteHeader locale={locale} />
        <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <SiteFooter locale={locale} />
        <SitePopups locale={locale} labels={popupLabels(locale)} />
      </body>
    </html>
  );
}
