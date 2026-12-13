import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { requireProfile } from "@/lib/auth";
import { LostTreasureGame } from "@/components/game-zone/lost-treasure-game";
import { getOverview } from "../actions";

export const metadata: Metadata = { title: "The Lost Treasure · Game Zone" };

export default async function LostTreasurePage({ params }: PageProps<"/[locale]/games/lost-treasure">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireProfile(locale);
  const res = await getOverview();

  if (!res.ok) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-navy-900">The Lost Treasure</h1>
        <p className="mt-3 text-muted">
          {res.error === "setup" ? "The Game Zone is not set up yet." : "The game could not load. Please refresh the page."}
        </p>
        <Link href={`/${locale}/dashboard`} className="mt-6 inline-block font-semibold text-navy-800 hover:underline">
          ← Dashboard
        </Link>
      </div>
    );
  }
  return <LostTreasureGame locale={locale} initial={res.data} />;
}
