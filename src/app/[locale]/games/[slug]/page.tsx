import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { requireProfile } from "@/lib/auth";
import { GrammarBattleGame } from "@/components/game-zone/grammar-battle-game";
import { LostTreasureGame } from "@/components/game-zone/lost-treasure-game";
import { TalkTownGame } from "@/components/game-zone/talk-town-game";
import { GRAMMAR_BATTLE_ID } from "@/lib/game-zone/grammar-battle";
import { getOverview } from "../actions";

const SLUG_RE = /^[a-z0-9-]{2,40}$/;

export async function generateMetadata({ params }: PageProps<"/[locale]/games/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) return {};
  const res = await getOverview(slug);
  return { title: res.ok && res.data.game ? `${res.data.game.title} · Game Zone` : "Game Zone" };
}

/**
 * One game of the Game Zone, by its address (/games/lost-treasure). Every game
 * made in the Game Admin plays here (Grammar Battle has its own battle screen, and a
 * game with conversations, Talk Town, its own town). Unpublished games are only open to admins
 * (as a preview): the database hides them from students.
 */
export default async function GamePage({ params }: PageProps<"/[locale]/games/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !SLUG_RE.test(slug)) notFound();
  await requireProfile(locale);
  const res = await getOverview(slug);

  if (!res.ok) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-navy-900">Game Zone</h1>
        <p className="mt-3 text-muted">
          {res.error === "setup" ? "The Game Zone is not set up yet." : "The game could not load. Please refresh the page."}
        </p>
        <Link href={`/${locale}/games`} className="mt-6 inline-block font-semibold text-navy-800 hover:underline">
          ← Game Zone
        </Link>
      </div>
    );
  }
  if (!res.data.game) notFound();
  // A game with a conversation stage gets the list of functions (topics) from the database.
  if (res.data.topics) return <TalkTownGame key={slug} locale={locale} initial={res.data} game={res.data.game} />;
  if (slug === GRAMMAR_BATTLE_ID) return <GrammarBattleGame key={slug} locale={locale} initial={res.data} game={res.data.game} />;
  return <LostTreasureGame key={slug} locale={locale} initial={res.data} game={res.data.game} />;
}
