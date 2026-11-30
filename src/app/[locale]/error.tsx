"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

const TEXT = {
  fr: { title: "Oups, un problème est survenu", lead: "Réessayez dans un instant. Si cela continue, revenez à l’accueil.", retry: "Réessayer", home: "Accueil" },
  en: { title: "Something went wrong", lead: "Please try again in a moment. If it keeps happening, go back to the home page.", retry: "Try again", home: "Home" },
  ar: { title: "حدث خطأ ما", lead: "حاول مرة أخرى بعد لحظة. إذا تكرر ذلك، عد إلى الصفحة الرئيسية.", retry: "حاول مرة أخرى", home: "الرئيسية" },
} as const;

/** Friendly error page. Shows no technical details, so nothing about the site leaks to visitors. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { locale } = useParams<{ locale: string }>();
  const t = TEXT[(locale as keyof typeof TEXT) in TEXT ? (locale as keyof typeof TEXT) : "fr"];
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-3xl font-semibold text-navy-900">{t.title}</h1>
      <p className="mt-3 text-muted">{t.lead}</p>
      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={reset} className="rounded-full bg-navy-800 px-6 py-3 font-semibold text-white hover:bg-navy-900">
          {t.retry}
        </button>
        <Link href={`/${locale ?? "fr"}`} className="rounded-full px-6 py-3 font-semibold text-navy-800 ring-1 ring-line hover:bg-white">
          {t.home}
        </Link>
      </div>
    </div>
  );
}
