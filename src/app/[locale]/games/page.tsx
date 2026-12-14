import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { courseImageUrl } from "@/lib/course-page";
import { GRAMMAR_BATTLE_ID, unitLabel } from "@/lib/game-zone/grammar-battle";
import { GAME_ID, LEVELS, UNITS, UPCOMING_GAMES, badgeLabel } from "@/lib/game-zone/lost-treasure";
import type { GzOverview } from "@/lib/game-zone/types";
import { getOverview } from "./actions";

type HubGame = { id: string; title: string; description: string; thumbnail_path: string | null; category: string; units: number[] };

export const metadata: Metadata = { title: "Game Zone" };

/** LEVEL-UP GAME ZONE: the games area, separate from the courses. */
export default async function GameZonePage({ params }: PageProps<"/[locale]/games">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireProfile(locale);
  // Games students can play: published and switched on, in the admin's order.
  const supabase = await createClient();
  const { data: list } = await supabase
    .from("gz_games")
    .select("id, title, description, thumbnail_path, category, units")
    .eq("is_published", true)
    .eq("is_active", true)
    .order("position")
    .order("title");
  const games = (list ?? []) as HubGame[];
  const res = await getOverview(games[0]?.id ?? GAME_ID);
  const o = res.ok ? res.data : null;
  const overviews = new Map<string, GzOverview>();
  if (o && games[0]) overviews.set(games[0].id, o);
  await Promise.all(
    games.slice(1).map(async (g) => {
      const r = await getOverview(g.id);
      if (r.ok) overviews.set(g.id, r.data);
    }),
  );
  const unitName = (n: number) => o?.game?.unit_titles?.[String(n)] ?? UNITS[n - 1];

  return (
    <div className="bg-[linear-gradient(180deg,#0a1a47,#06102e)] text-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-xs font-black tracking-[0.3em] text-[#8fb2ff]">LEVEL-UP 2BAC</p>
        <h1 className="mt-1 font-display text-5xl font-extrabold tracking-tight sm:text-6xl" dir="ltr">
          GAME <span className="text-gold-400">ZONE</span>
        </h1>
        <p className="mt-2 text-lg font-bold tracking-[0.2em] text-white/80" dir="ltr">
          LEARN. PLAY. LEVEL UP.
        </p>
        <p className="mt-2 text-white/70" dir="rtl" lang="ar">
          تعلّم الإنجليزية وأنت تلعب: اجمع النقاط والمفاتيح والشارات.
        </p>

        {!o ? (
          <p className="mt-10 rounded-2xl border border-white/15 bg-white/5 px-5 py-6 text-white/80">
            {res.ok === false && res.error === "setup"
              ? "The Game Zone is not set up yet. (Admin: run the game_zone SQL files from supabase/migrations in the Supabase SQL Editor.)"
              : "The Game Zone could not load. Please refresh the page."}
          </p>
        ) : (
          <>
            <div className="mt-8 grid gap-3 sm:grid-cols-3" dir="ltr">
              <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
                <div className="text-xs font-bold tracking-wider text-white/60 uppercase">✨ Game Zone XP</div>
                <div className="mt-1 text-4xl font-black text-gold-400 tabular-nums">{o.xp_total}</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
                <div className="text-xs font-bold tracking-wider text-white/60 uppercase">🏆 Adventures finished</div>
                <div className="mt-1 text-4xl font-black text-gold-400 tabular-nums">{o.history.length}</div>
              </div>
              <div className="rounded-2xl border border-white/12 bg-white/5 p-5">
                <div className="text-xs font-bold tracking-wider text-white/60 uppercase">🏅 Badges</div>
                {o.badges.length ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {o.badges.map((b) => (
                      <span key={b.badge} title={b.description ?? badgeLabel(b.badge).text} className="rounded-full bg-white/10 px-3 py-1 text-sm font-bold">
                        {b.icon ?? badgeLabel(b.badge).icon} {b.title ?? badgeLabel(b.badge).name}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="mt-2 text-sm text-white/60">Find the treasure to earn your first badge.</div>
                )}
              </div>
            </div>

            {games.length === 0 && (
              <p className="mt-12 rounded-2xl border border-white/15 bg-white/5 px-5 py-6 text-white/80" dir="ltr">
                No game is open right now. Come back soon!
              </p>
            )}
            {games.map((g, i) => {
              const ov = overviews.get(g.id);
              const playable = Object.keys(ov?.units ?? {})
                .map(Number)
                .sort((x, y) => x - y);
              const thumb = courseImageUrl(g.thumbnail_path);
              const isLT = g.id === GAME_ID;
              const isGB = g.id === GRAMMAR_BATTLE_ID;
              const talk = ov?.topics ?? null;
              const isTT = talk !== null;
              const openTopics = (talk ?? []).filter((t) => t.dialogues > 0).length;
              return (
                <div key={g.id}>
                  <h2 className="mt-12 text-xs font-black tracking-[0.25em] text-[#8fb2ff]" dir="ltr">
                    GAME {String(i + 1).padStart(2, "0")}
                  </h2>
                  <Link
                    href={`/${locale}/games/${g.id}`}
                    dir="ltr"
                    className="group mt-3 grid overflow-hidden rounded-3xl border border-gold-400/40 bg-[radial-gradient(700px_300px_at_90%_0%,rgba(47,107,255,0.45),transparent),linear-gradient(135deg,#112c73,#0a1a47)] shadow-[0_30px_60px_-30px_rgba(241,201,86,0.5)] transition hover:-translate-y-1 sm:grid-cols-[1.4fr_1fr]"
                  >
                    <div className="p-7 sm:p-9">
                      <p className="text-xs font-black tracking-[0.2em] text-[#8fb2ff] uppercase">{isTT ? "Conversations" : isGB ? "Battle" : "Adventure"} · {g.category}</p>
                      <h3 className="mt-1 font-display text-4xl font-extrabold text-gold-300 uppercase sm:text-5xl">{g.title}</h3>
                      {g.description && <p className="mt-3 max-w-md text-white/80">{g.description}</p>}
                      <p className="mt-4 text-sm text-white/60">
                        {isTT
                          ? openTopics
                            ? `${openTopics} place${openTopics > 1 ? "s" : ""} to visit`
                            : "Conversations coming soon"
                          : playable.length === 0
                          ? "Questions coming soon"
                          : playable.length === 1
                            ? `Unit ${playable[0]} · ${unitName(playable[0])}`
                            : `Units ${playable.join(", ")}`}
                        {isGB && playable.length > 1 ? " or all units" : ""}{" "}
                        · Easy / Medium / Hard
                      </p>
                      <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-gold-400 px-6 py-3 font-black text-navy-950 shadow-[0_5px_0_#b8901f]">
                        {ov?.active
                          ? isTT
                            ? `▶ Continue (${ov.active.topic_title ?? "conversation"} · ${LEVELS[ov.active.difficulty].label})`
                            : isGB
                            ? `▶ Continue (${unitLabel(ov.active.unit)} · ${LEVELS[ov.active.difficulty].label})`
                            : `▶ Continue (stage ${Math.min(ov.active.stage, 5)} · ${LEVELS[ov.active.difficulty].label})`
                          : "▶ Play now"}
                      </span>
                    </div>
                    <div className="relative hidden items-center justify-center overflow-hidden sm:flex" aria-hidden>
                      {thumb ? (
                        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded picture of any size, served by storage
                        <img src={thumb} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:scale-105" />
                      ) : (
                        <>
                          <div className="text-[9rem] leading-none drop-shadow-[0_10px_30px_rgba(241,201,86,0.45)] transition group-hover:scale-110">{isLT ? "🏝️" : isGB ? "⚔️" : isTT ? "🏙️" : "🎮"}</div>
                          {!isGB && !isTT && <div className="absolute end-10 bottom-8 text-6xl">🗝️</div>}
                        </>
                      )}
                    </div>
                  </Link>
                </div>
              );
            })}

            {o.history.length > 0 && (
              <div className="mt-8" dir="ltr">
                <h2 className="text-sm font-black tracking-wider text-white/70 uppercase">Recent adventures</h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {o.history.slice(0, 4).map((h) => {
                    const total = h.correct + h.wrong;
                    return (
                      <li key={h.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm">
                        <span>
                          {unitLabel(h.unit)} · {LEVELS[h.difficulty].label}
                          <span className="ms-2 text-white/50">{new Date(h.finished_at).toLocaleDateString(locale === "ar" ? "ar-MA" : locale)}</span>
                        </span>
                        <span className="font-bold">
                          ⭐ {h.score} · 🎯 {total ? Math.round((h.correct / total) * 100) : 0}% · <span className="text-gold-400">+{h.xp} XP</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <h2 className="mt-12 text-sm font-black tracking-wider text-white/70 uppercase" dir="ltr">Coming soon</h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4" dir="ltr">
              {UPCOMING_GAMES.filter((u) => !games.some((g) => g.title.toLowerCase() === u.name.toLowerCase())).map((g) => (
                <li key={g.name} className="rounded-2xl border border-dashed border-white/15 bg-white/[0.03] p-4 text-white/60">
                  <div className="text-3xl grayscale">{g.icon}</div>
                  <div className="mt-2 font-bold">{g.name}</div>
                  <div className="text-xs">🔒 Soon</div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
