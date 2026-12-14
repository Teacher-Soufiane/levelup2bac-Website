"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getResults, nextRound, startAdventure, submitAnswer } from "@/app/[locale]/games/actions";
import { ALL_UNITS, BATTLE_LEVELS, OPPONENTS, PLAYER_ICON, unitLabel } from "@/lib/game-zone/grammar-battle";
import { UNITS, badgeLabel } from "@/lib/game-zone/lost-treasure";
import type { Difficulty, GzAnswerResult, GzBadgeInfo, GzError, GzGameMeta, GzOverview, GzResults, GzRound, GzSession, GzStageMeta } from "@/lib/game-zone/types";
import { DIFFICULTIES } from "@/lib/game-zone/types";
import { ChoiceQuestion, LettersQuestion, OrderQuestion, QuestionMedia, TextQuestion } from "./questions";
import { play, readPref, savePref } from "./sound";
import { Confetti, TimerBar, useCountdown, XpPop } from "./ui";
import "./game-zone.css";

/**
 * Grammar Battle: one timed grammar question at a time against five opponents.
 * Every correct answer is a hit; an opponent falls after its "need" of hits (or
 * when its questions run out). The database picks the questions, checks the
 * answers and gives the XP (gz_start / gz_next_round / gz_answer), exactly as in
 * The Lost Treasure: answers never reach the browser before the student answers.
 */

type Screen = "intro" | "setup" | "versus" | "play" | "roundWon" | "victory" | "results";
type Pop = { id: number; text: string; tone: "gold" | "blue" | "red" };
type BadgeMap = Record<string, Pick<GzBadgeInfo, "title" | "icon" | "description">>;

const ERRORS: Record<GzError, string> = {
  setup: "The Game Zone is not set up yet. Please try again later.",
  not_allowed: "Your account cannot play right now. Contact your teacher.",
  no_questions: "There are no grammar questions for this choice yet. Choose another unit or level.",
  not_pending: "This question was already answered. Loading the next one…",
  not_active: "This battle has ended.",
  not_found: "Battle not found. Start a new one.",
  no_game: "This game is not available.",
  server: "Connection problem. Check your internet and try again.",
};

const noSubscribe = () => () => {};
const toMap = (list: GzBadgeInfo[] | undefined): BadgeMap => Object.fromEntries((list ?? []).map((b) => [b.id, b]));

function Ar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p dir="rtl" lang="ar" className={`font-sans text-sm text-white/65 ${className}`}>
      {children}
    </p>
  );
}

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function opponentOf(stages: GzStageMeta[], n: number) {
  const s = stages.find((x) => x.stage === n);
  const look = OPPONENTS[Math.min(Math.max(n, 1), 5) - 1];
  return { n, name: s?.title || `Opponent ${n}`, tagline: s?.tagline ?? "", story: s?.description ?? "", howTo: s?.how_to ?? [], hintAr: s?.hint_ar ?? "", need: s?.need ?? 4, ...look };
}

/** The opponent's health: hits still needed to win the round. */
function HealthBar({ left, total, color }: { left: number; total: number; color: string }) {
  const pct = total ? Math.max(0, Math.min(100, (left / total) * 100)) : 0;
  return (
    <div className="w-full">
      <div className="h-3 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Opponent health" aria-valuemin={0} aria-valuemax={total} aria-valuenow={left}>
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}, #ffffff)` }} />
      </div>
      <p className="mt-1 text-xs font-bold text-white/70">
        {left} {left === 1 ? "hit" : "hits"} to win
      </p>
    </div>
  );
}

export function GrammarBattleGame({ locale, initial, game }: { locale: string; initial: GzOverview; game: GzGameMeta }) {
  const R = {
    correct: game.rewards?.correct ?? 10,
    speed: game.rewards?.speed ?? 5,
    combo: game.rewards?.combo ?? 15,
    every: game.rewards?.combo_every ?? 3,
    stage: game.rewards?.stage ?? 20,
    game: game.rewards?.game ?? 50,
  };
  const titles = game.unit_titles ?? {};
  const unitCount = (n: number) => initial.units[String(n)] ?? 0;
  const allCount = Object.values(initial.units).reduce((a, b) => a + b, 0);

  const [badgeInfo, setBadgeInfo] = useState<BadgeMap>(() =>
    Object.fromEntries(initial.badges.filter((b) => b.title).map((b) => [b.badge, { title: b.title!, icon: b.icon ?? "🏅", description: b.description ?? "" }])),
  );
  const [active, setActive] = useState<GzSession | null>(initial.active);
  const [screen, setScreen] = useState<Screen>("intro");
  const [session, setSession] = useState<GzSession | null>(initial.active);
  const [round, setRound] = useState<GzRound | null>(null);
  const [shown, setShown] = useState<GzAnswerResult | null>(null);
  const [last, setLast] = useState<GzAnswerResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; retry?: () => void } | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [hit, setHit] = useState(0);
  const [results, setResults] = useState<GzResults | null>(null);
  const firstPlayable = Object.keys(initial.units).map(Number).sort((a, b) => a - b)[0];
  const [unit, setUnit] = useState<number>(initial.active?.unit ?? firstPlayable ?? ALL_UNITS);
  const [difficulty, setDifficulty] = useState<Difficulty>(initial.active?.difficulty ?? "easy");
  const savedSfx = useSyncExternalStore(noSubscribe, () => readPref("sfx"), () => true);
  const [sfxChoice, setSfx] = useState<boolean | null>(null);
  const sfx = sfxChoice ?? savedSfx;
  const popId = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [screen]);

  const sound = useCallback((n: Parameters<typeof play>[0]) => play(n, sfx), [sfx]);
  const pop = (text: string, tone: Pop["tone"] = "gold") => {
    const id = ++popId.current;
    setPops((p) => [...p, { id, text, tone }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1200);
  };
  const fail = (code: GzError, retry?: () => void) => setError({ text: ERRORS[code] ?? ERRORS.server, retry: code === "server" ? retry : undefined });

  // ---- Flow ---------------------------------------------------------------
  async function loadRound(s: GzSession) {
    setBusy(true);
    setError(null);
    const res = await nextRound(s.id);
    setBusy(false);
    if (!res.ok) return fail(res.error, () => void loadRound(s));
    setSession(res.data.session);
    const r = res.data.round;
    if (!r) {
      setScreen(res.data.session.stage > 5 ? "victory" : "versus");
      return;
    }
    setRound(r);
    setShown(null);
    setScreen("play");
  }

  const startNew = async () => {
    sound("click");
    setBusy(true);
    setError(null);
    const res = await startAdventure(game.id, unit, difficulty, true);
    setBusy(false);
    if (!res.ok) return fail(res.error, () => void startNew());
    setSession(res.data);
    setActive(res.data);
    setLast(null);
    setResults(null);
    setScreen("versus");
  };

  const resume = async () => {
    if (!active) return;
    sound("click");
    setSession(active);
    if (active.has_pending) await loadRound(active);
    else setScreen("versus");
  };

  const answer = async (response: string[]) => {
    if (!session || !round || busy || shown) return;
    const q = round.questions.find((x) => !x.answered);
    if (!q) return;
    setBusy(true);
    const res = await submitAnswer(session.id, q.id, response, q.media?.has_example === true);
    setBusy(false);
    if (!res.ok) {
      if (res.error === "not_pending") return loadRound(session);
      return fail(res.error, () => void answer(response));
    }
    const r = res.data;
    setSession(r.session);
    setLast(r);
    setShown(r);
    if (r.new_badge_info?.length) setBadgeInfo((m) => ({ ...m, ...toMap(r.new_badge_info) }));
    if (r.correct) {
      setHit((n) => n + 1);
      sound(r.combo_hit ? "combo" : "correct");
      pop(`+${R.correct + (r.fast ? R.speed : 0)}`);
      if (r.fast && R.speed) setTimeout(() => pop(`⚡ +${R.speed}`, "blue"), 250);
      if (r.combo_hit && R.combo) setTimeout(() => pop(`🔥 +${R.combo}`, "gold"), 500);
    } else {
      sound("wrong");
    }
    if (r.game_complete) setActive(null);
  };

  const next = () => {
    sound("click");
    if (last?.stage_complete) {
      sound("key");
      setScreen("roundWon");
    } else if (session) {
      void loadRound(session);
    }
  };

  const openResults = async () => {
    if (!session) return;
    sound("click");
    setBusy(true);
    const res = await getResults(session.id);
    setBusy(false);
    if (!res.ok) return fail(res.error, () => void openResults());
    setResults(res.data);
    if (res.data.badge_info?.length) setBadgeInfo((m) => ({ ...m, ...toMap(res.data.badge_info) }));
    setScreen("results");
  };

  // ---- Timer: an unanswered question counts as a miss ------------------------
  const question = round?.questions.find((q) => !q.answered);
  const timerOn = screen === "play" && !!question && !shown && !busy;
  const left = useCountdown(round?.time_limit ?? 30, timerOn, round ? `${round.round}` : "none", () => void answer([]));
  useEffect(() => {
    if (timerOn && left > 0 && left <= 5 && Number.isInteger(left)) sound("tick");
  }, [left, timerOn, sound]);

  // ---- Layout -------------------------------------------------------------
  const stages = session?.stages ?? game.stages;
  const plan = session?.stage_plan?.length ? session.stage_plan : [1, 2, 3, 4, 5];
  const foe = opponentOf(stages, Math.min(session?.stage ?? 1, 5));
  const roundFoe = opponentOf(stages, round?.stage ?? foe.n);
  const need = session?.stage_need ?? roundFoe.need;
  const hpLeft = Math.max(0, need - (round && session && round.stage === session.stage ? session.stage_correct : need));
  const position = (n: number) => Math.max(1, plan.indexOf(n) + 1);
  const inGame = session && screen !== "intro" && screen !== "setup";

  return (
    <div className="gz-root" ref={topRef}>
      <div className="relative mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-10 sm:px-6">
        <header className="flex flex-wrap items-center gap-3 py-4">
          <Link href={`/${locale}/games`} className="gz-btn gz-btn-ghost px-3 py-2 text-sm" aria-label="Back to the Game Zone">
            <span aria-hidden>←</span> <span className="hidden sm:inline">Game Zone</span>
          </Link>
          {inGame && (
            <ol className="flex items-center gap-1.5" aria-label="Opponents">
              {plan.map((n) => {
                const o = OPPONENTS[n - 1];
                const done = session.stage > n;
                return (
                  <li
                    key={n}
                    title={opponentOf(stages, n).name}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-base ${done ? "bg-[#2fbf71]/25" : n === session.stage ? "bg-white/20 ring-2 ring-[#ffd84d]" : "bg-white/5 opacity-50"}`}
                  >
                    <span aria-hidden>{done ? "✓" : o.icon}</span>
                    <span className="sr-only">
                      {opponentOf(stages, n).name}: {done ? "defeated" : n === session.stage ? "now" : "later"}
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
          <div className="ms-auto flex items-center gap-2">
            {inGame && (
              <span className="relative rounded-full bg-white/10 px-3 py-1.5 text-sm font-extrabold">
                <span className="text-[#ffd84d]">★</span> {session.score}
                <span className="sr-only"> points</span>
                {pops.map((p) => (
                  <XpPop key={p.id} text={p.text} tone={p.tone} />
                ))}
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setSfx(!sfx);
                savePref("sfx", !sfx);
              }}
              aria-pressed={sfx}
              className="gz-btn gz-btn-ghost h-10 w-10 p-0"
              title={sfx ? "Sound effects on" : "Sound effects off"}
              aria-label="Sound effects"
            >
              {sfx ? "🔊" : "🔇"}
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-[#ef4d5a]/40 bg-[#ef4d5a]/15 px-4 py-3 text-sm">
            <span className="flex-1">{error.text}</span>
            {error.retry && (
              <button type="button" className="font-bold underline" onClick={() => error.retry?.()} disabled={busy}>
                Try again
              </button>
            )}
            <button type="button" className="font-bold underline" onClick={() => setError(null)}>
              OK
            </button>
          </div>
        )}

        <main className="flex flex-1 flex-col justify-center" dir="ltr">
          {screen === "intro" && (
            <section className="gz-rise grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">LEVEL-UP GAME ZONE · GRAMMAR</p>
                <h1 className="gz-title mt-2 text-5xl leading-none sm:text-6xl">{game.title.toUpperCase()}</h1>
                {game.description && <p className="mt-5 text-lg leading-relaxed text-white/85">{game.description}</p>}
                <Ar className="mt-2">واجه خمسة خصوم في معارك نحوية: كل إجابة صحيحة ضربة!</Ar>
                <div className="gz-card mt-6 p-5">
                  <p className="text-sm font-black tracking-wider text-[#ffd84d] uppercase">How to win</p>
                  {game.instructions && <p className="mt-1 text-white/85">{game.instructions}</p>}
                  <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-white/80 sm:grid-cols-3">
                    <li>⚔️ Correct answer: <b>+{R.correct} XP</b></li>
                    {R.speed > 0 && <li>⚡ Fast answer: <b>+{R.speed}</b></li>}
                    {R.combo > 0 && <li>🔥 {R.every} in a row: <b>+{R.combo}</b></li>}
                    {R.stage > 0 && <li>🏳️ Opponent defeated: <b>+{R.stage}</b></li>}
                    {R.game > 0 && <li>🏆 Battle won: <b>+{R.game}</b></li>}
                    <li>💪 Mistakes cost <b>nothing</b></li>
                  </ul>
                  <p className="mt-3 text-xs text-white/55">XP is only given once for each question, opponent and battle: replay to practise as much as you like.</p>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  {active && (
                    <button type="button" className="gz-btn gz-btn-gold" onClick={resume} disabled={busy}>
                      ▶ Continue battle
                      <span className="text-xs font-bold opacity-70">
                        ({unitLabel(active.unit)} · {BATTLE_LEVELS[active.difficulty].label})
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    className={`gz-btn ${active ? "gz-btn-ghost" : "gz-btn-gold"}`}
                    onClick={() => {
                      sound("click");
                      setScreen("setup");
                    }}
                    disabled={busy}
                  >
                    {active ? "New battle" : "Start a battle"}
                  </button>
                </div>
                {!initial.can_play && <p className="mt-4 text-sm text-[#ff8a94]">{ERRORS.not_allowed}</p>}
              </div>
              <div className="flex justify-center" aria-hidden>
                <div className="gz-float relative flex h-56 w-56 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,216,77,0.35),rgba(47,107,255,0.2)_60%,transparent_70%)] sm:h-72 sm:w-72">
                  <span className="text-[8rem] leading-none drop-shadow-[0_20px_40px_rgba(241,201,86,0.35)] sm:text-[10rem]">⚔️</span>
                </div>
              </div>
            </section>
          )}

          {screen === "setup" && (
            <section className="gz-rise">
              <h1 className="gz-title text-4xl">Choose your battle</h1>
              <Ar className="mt-1">اختر الوحدة (أو كل الوحدات) ومستوى الصعوبة</Ar>

              <h2 className="mt-7 text-sm font-black tracking-wider text-[#8fb2ff] uppercase">1 · Choose a unit</h2>
              {allCount === 0 ? (
                <p className="gz-card mt-3 p-5 text-white/80">
                  No grammar questions are ready yet. Your teacher is preparing them: come back soon!
                  <Ar className="mt-2">لا توجد أسئلة بعد. عد قريباً!</Ar>
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  <button
                    type="button"
                    onClick={() => setUnit(ALL_UNITS)}
                    data-state={unit === ALL_UNITS ? "selected" : "idle"}
                    className="gz-option col-span-2 text-sm sm:col-span-4 lg:col-span-6"
                  >
                    <span className="block text-xs font-black text-[#ffd84d]">🌍 ALL UNITS</span>
                    <span className="font-semibold">Mixed questions from every unit · {allCount} questions</span>
                  </button>
                  {UNITS.map((fallback, i) => {
                    const n = i + 1;
                    const count = unitCount(n);
                    return (
                      <button key={n} type="button" disabled={!count} onClick={() => setUnit(n)} data-state={unit === n ? "selected" : count ? "idle" : "dim"} className="gz-option text-sm">
                        <span className="block text-xs font-black text-[#8fb2ff]">UNIT {n}</span>
                        <span className="font-semibold">{titles[String(n)] ?? fallback}</span>
                        <span className="mt-1 block text-[11px] text-white/50">{count ? `${count} questions` : "Coming soon"}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              <h2 className="mt-7 text-sm font-black tracking-wider text-[#8fb2ff] uppercase">2 · Choose your level</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {DIFFICULTIES.map((d) => (
                  <button key={d} type="button" onClick={() => setDifficulty(d)} data-state={difficulty === d ? "selected" : "idle"} className="gz-option p-5">
                    <span className="text-2xl" aria-hidden>
                      {BATTLE_LEVELS[d].icon}
                    </span>
                    <span className="mt-2 block text-xl font-black">{BATTLE_LEVELS[d].label}</span>
                    <span className="mt-1 block text-sm text-white/75">{BATTLE_LEVELS[d].blurb}</span>
                    <Ar className="mt-2 text-xs">{BATTLE_LEVELS[d].hintAr}</Ar>
                  </button>
                ))}
              </div>

              {active && <p className="mt-5 text-sm text-[#ffd84d]">Starting a new battle ends the one in progress. The XP you earned stays yours.</p>}
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" className="gz-btn gz-btn-gold min-w-56" onClick={startNew} disabled={busy || !initial.can_play || allCount === 0 || (unit !== ALL_UNITS && !unitCount(unit))}>
                  {busy ? "Preparing…" : "To battle! ⚔️"}
                </button>
                <button type="button" className="gz-btn gz-btn-ghost" onClick={() => setScreen("intro")}>
                  Back
                </button>
              </div>
            </section>
          )}

          {screen === "versus" && session && (
            <section className="gz-rise mx-auto w-full max-w-2xl">
              <div className="gz-card p-6 text-center sm:p-8">
                <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">
                  ROUND {position(foe.n)} OF {plan.length} · {unitLabel(session.unit, titles).toUpperCase()} · {BATTLE_LEVELS[session.difficulty].label.toUpperCase()}
                </p>
                <div className="mt-5 flex items-center justify-center gap-6 sm:gap-10">
                  <div>
                    <div className="text-6xl" aria-hidden>
                      {PLAYER_ICON}
                    </div>
                    <p className="mt-1 text-sm font-bold">You</p>
                  </div>
                  <span className="gz-title text-3xl text-[#ffd84d]">VS</span>
                  <div>
                    <div className="gz-float text-6xl" aria-hidden>
                      {foe.icon}
                    </div>
                    <p className="mt-1 text-sm font-bold" style={{ color: foe.color }}>
                      {foe.name}
                    </p>
                  </div>
                </div>
                <h1 className="gz-title mt-5 text-4xl sm:text-5xl">{foe.name}</h1>
                {foe.tagline && <p className="mt-2 font-semibold text-[#ffd84d]">{foe.tagline}</p>}
                {foe.story && <p className="mt-3 leading-relaxed text-white/85">{foe.story}</p>}
                {foe.howTo.length > 0 && (
                  <ul className="mx-auto mt-4 max-w-md space-y-1.5 text-left">
                    {foe.howTo.map((h) => (
                      <li key={h} className="flex gap-2 text-white/90">
                        <span className="text-[#ffd84d]">◆</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
                {foe.hintAr && <Ar className="mt-3">{foe.hintAr}</Ar>}
                <p className="mt-5 rounded-2xl bg-white/5 p-3 text-sm">
                  Land <b>{session.stage_need} correct answers</b> to defeat {foe.name}. A miss costs nothing: a new question comes.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" className="gz-btn gz-btn-gold min-w-48" disabled={busy} onClick={() => loadRound(session)}>
                    {busy ? "Loading…" : "Fight! ⚔️"}
                  </button>
                </div>
              </div>
            </section>
          )}

          {screen === "play" && session && round && (
            <section className="mx-auto w-full max-w-3xl">
              <div className="gz-card mb-4 grid grid-cols-[auto_1fr_auto] items-center gap-3 p-3 sm:gap-5 sm:p-4">
                <div className="text-center">
                  <div className="text-3xl sm:text-4xl" aria-hidden>
                    {PLAYER_ICON}
                  </div>
                  {session.combo >= 2 ? (
                    <span className="gz-pop mt-1 inline-block rounded-full bg-[#ef4d5a]/20 px-2 py-0.5 text-xs font-black text-[#ffb3ba]">🔥 x{session.combo}</span>
                  ) : (
                    <span className="mt-1 block text-xs font-bold text-white/60">You</span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                    <p className="min-w-0 text-xs font-black tracking-[0.15em] uppercase" style={{ color: roundFoe.color }}>
                      Round {position(round.stage)} · {roundFoe.name}
                    </p>
                    <TimerBar left={left} total={round.time_limit} />
                  </div>
                  <div className="mt-2">
                    <HealthBar left={hpLeft} total={need} color={roundFoe.color} />
                  </div>
                </div>
                <div className="text-center">
                  <div key={hit} className={`text-3xl sm:text-4xl ${shown?.correct ? "gz-shake" : ""}`} aria-hidden>
                    {roundFoe.icon}
                  </div>
                  {shown?.correct && <span className="gz-pop mt-1 block text-xs font-black text-[#ffd84d]">HIT!</span>}
                </div>
              </div>

              <div className="gz-card gz-rise p-5 sm:p-8" key={round.round}>
                {question && <QuestionMedia media={question.media} />}
                {question?.kind === "letters" ? (
                  <LettersQuestion key={question.id} question={question} busy={busy} shown={shown} onSubmit={answer} />
                ) : question?.kind === "text" ? (
                  <TextQuestion key={question.id} question={question} busy={busy} shown={shown} onSubmit={answer} />
                ) : question?.kind === "order" ? (
                  <OrderQuestion key={question.id} question={question} busy={busy} shown={shown} onSubmit={answer} />
                ) : question ? (
                  <ChoiceQuestion key={question.id} question={question} busy={busy} shown={shown} onSubmit={answer} />
                ) : (
                  <p className="text-center text-white/70">Loading the next question…</p>
                )}

                {shown && (
                  <div className={`gz-rise mt-6 rounded-2xl p-4 sm:p-5 ${shown.correct ? "bg-[#2fbf71]/15" : "bg-[#ef4d5a]/12"}`} aria-live="polite">
                    <p className="text-lg font-black">
                      {shown.correct ? "⚔️ Direct hit!" : left <= 0 ? "⏱ Time's up!" : "🛡️ Blocked! Not quite."}
                      {shown.correct && (
                        <span className="ms-2 text-sm font-bold text-[#ffd84d]">
                          +{shown.points - (shown.stage_complete ? R.stage : 0) - (shown.game_complete ? R.game : 0)} points
                          {shown.fast ? " · ⚡ fast" : ""}
                          {shown.combo_hit ? " · 🔥 combo" : ""}
                        </span>
                      )}
                    </p>
                    {!shown.correct && shown.answer && (
                      <p className="mt-1">
                        Correct answer: <strong className="text-[#ffd84d]">{shown.answer}</strong>
                      </p>
                    )}
                    {shown.explanation && <p className="mt-2 text-white/85">{shown.explanation}</p>}
                    {shown.example && (
                      <p className="mt-2 text-white/85">
                        <span className="font-bold text-[#ffd84d]">Example: </span>
                        <em>{shown.example}</em>
                      </p>
                    )}
                    {!shown.correct && <Ar className="mt-2">لا بأس! اقرأ الشرح وتابع، الخطأ لا يُنقص نقاطك.</Ar>}
                    <div className="mt-4 flex justify-end">
                      <button type="button" className="gz-btn gz-btn-gold min-w-40" onClick={next} disabled={busy} autoFocus>
                        {shown.stage_complete ? "Finish the round →" : "Next question →"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {screen === "roundWon" && session && last && (
            <section className="gz-rise mx-auto max-w-xl text-center">
              <Confetti count={50} />
              <div className="gz-key-fly mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b8,#f1c956_55%,#b8801a)] text-7xl shadow-[0_0_60px_rgba(241,201,86,0.6)]" aria-hidden>
                🏳️
              </div>
              <p className="mt-6 text-xs font-black tracking-[0.25em] text-[#8fb2ff]">ROUND {position(last.completed_stage ?? 1)} WON</p>
              <h1 className="gz-title mt-1 text-4xl sm:text-5xl">{opponentOf(stages, last.completed_stage ?? 1).name} is defeated!</h1>
              {R.stage > 0 && (
                <p className="mt-3 text-white/80">
                  <b className="text-[#ffd84d]">+{R.stage} points</b> round bonus.
                </p>
              )}
              <Ar className="mt-2">أحسنت! هزمت خصماً جديداً.</Ar>
              <div className="mt-6 flex flex-wrap justify-center gap-6 text-sm">
                <span>✅ {session.correct} correct</span>
                <span>⭐ {session.score} points</span>
                <span>🔥 best combo {session.best_combo}</span>
              </div>
              <div className="mt-8 flex justify-center">
                <button
                  type="button"
                  className="gz-btn gz-btn-gold min-w-56"
                  autoFocus
                  onClick={() => {
                    if (last.game_complete) {
                      sound("victory");
                      setScreen("victory");
                    } else {
                      sound("click");
                      setScreen("versus");
                    }
                  }}
                >
                  {last.game_complete ? "Claim your victory! 🏆" : "Next opponent →"}
                </button>
              </div>
            </section>
          )}

          {screen === "victory" && session && (
            <section className="gz-rise mx-auto max-w-2xl text-center">
              <Confetti count={110} />
              <div className="gz-float text-[8rem] leading-none" aria-hidden>
                🏆
              </div>
              <p className="mt-4 text-xs font-black tracking-[0.25em] text-[#8fb2ff]">ALL OPPONENTS DEFEATED</p>
              <h1 className="gz-title mt-1 text-4xl sm:text-6xl">You won the Grammar Battle!</h1>
              <Ar className="mt-2">مبروك! لقد فزت في معركة القواعد.</Ar>
              <p className="mt-4 text-lg">
                <b className="text-[#ffd84d]">{session.score}</b> points · <b className="text-[#ffd84d]">+{session.xp} XP</b> added to your Game Zone total
              </p>
              {(last?.new_badges.length ?? 0) > 0 && (
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {last!.new_badges.map((b) => (
                    <div key={b} className="gz-card gz-pop px-5 py-3">
                      <div className="text-3xl">{badgeLabel(b, badgeInfo).icon}</div>
                      <div className="font-black">{badgeLabel(b, badgeInfo).name}</div>
                      <div className="text-xs text-white/70">{badgeLabel(b, badgeInfo).text}</div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mt-8 flex justify-center">
                <button type="button" className="gz-btn gz-btn-gold min-w-56" onClick={openResults} disabled={busy}>
                  {busy ? "Loading…" : "See my results"}
                </button>
              </div>
            </section>
          )}

          {screen === "results" && results && (
            <BattleResults
              results={results}
              titles={titles}
              stages={stages}
              locale={locale}
              onReplay={() => {
                sound("click");
                setSession(null);
                setScreen("setup");
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function BattleResults({
  results,
  titles,
  stages,
  locale,
  onReplay,
}: {
  results: GzResults;
  titles: Record<string, string>;
  stages: GzStageMeta[];
  locale: string;
  onReplay: () => void;
}) {
  const s = results.session;
  const total = s.correct + s.wrong;
  const accuracy = total ? Math.round((s.correct / total) * 100) : 0;
  const xp = results.xp_by_reason;
  const rows: [string, number | undefined][] = [
    ["Correct answers", xp.correct],
    ["Fast answers", xp.speed],
    ["Combos", xp.combo],
    ["Opponents defeated", xp.stage],
    ["Battle won", xp.game],
  ];
  return (
    <section className="gz-rise mx-auto w-full max-w-3xl">
      <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">
        {unitLabel(s.unit, titles).toUpperCase()} · {BATTLE_LEVELS[s.difficulty].label.toUpperCase()}
      </p>
      <h1 className="gz-title mt-1 text-4xl">Battle report</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["⭐ Points", s.score],
          ["🎯 Accuracy", `${accuracy}%`],
          ["🔥 Best combo", s.best_combo],
          ["⏱ Time", formatTime(results.seconds)],
        ].map(([k, v]) => (
          <div key={k as string} className="gz-card p-4">
            <div className="text-xs font-bold text-white/60 uppercase">{k}</div>
            <div className="mt-1 text-2xl font-black text-[#ffd84d] tabular-nums">{v}</div>
          </div>
        ))}
      </div>
      <div className="gz-card mt-4 p-5">
        <p className="font-black">
          +{s.xp} XP earned in this battle <span className="text-sm font-semibold text-white/60">({s.correct} correct, {s.wrong} missed)</span>
        </p>
        <ul className="mt-2 grid gap-1 text-sm text-white/80 sm:grid-cols-2">
          {rows
            .filter(([, v]) => (v ?? 0) > 0)
            .map(([k, v]) => (
              <li key={k}>
                {k}: <b>+{v}</b>
              </li>
            ))}
        </ul>
        {s.xp === 0 && <p className="mt-2 text-sm text-white/60">You already earned the XP for these questions: practice makes perfect!</p>}
      </div>

      {results.mistakes.length > 0 ? (
        <div className="mt-6">
          <h2 className="text-sm font-black tracking-wider text-white/70 uppercase">Review your mistakes</h2>
          <ul className="mt-3 space-y-3">
            {results.mistakes.map((m, i) => (
              <li key={i} className="gz-card p-4">
                <p className="text-xs font-bold text-[#8fb2ff]">vs {opponentOf(stages, m.stage).name}</p>
                <p className="mt-1 font-semibold">{m.prompt}</p>
                <p className="mt-2 text-sm">
                  {m.your_answer ? (
                    <>
                      Your answer: <span className="text-[#ff8a94] line-through">{m.your_answer}</span> ·{" "}
                    </>
                  ) : (
                    <span className="text-white/60">No answer (time) · </span>
                  )}
                  Correct: <b className="text-[#6fd3a8]">{m.correct_answer}</b>
                </p>
                {m.explanation && <p className="mt-1 text-sm text-white/75">{m.explanation}</p>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="gz-card mt-6 p-5 text-center font-bold">💎 A flawless battle: not a single mistake!</p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" className="gz-btn gz-btn-gold min-w-48" onClick={onReplay}>
          ⚔️ Battle again
        </button>
        <Link href={`/${locale}/games`} className="gz-btn gz-btn-ghost">
          Game Zone
        </Link>
      </div>
    </section>
  );
}
