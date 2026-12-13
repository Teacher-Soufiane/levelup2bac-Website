"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getResults, nextRound, startAdventure, submitAnswer } from "@/app/[locale]/games/actions";
import { GAME_ID, LEVELS, STORY, UNITS, badgeLabel, stagesFrom } from "@/lib/game-zone/lost-treasure";
import type { Difficulty, GzAnswerResult, GzBadgeInfo, GzError, GzGameMeta, GzOverview, GzResults, GzRound, GzSession } from "@/lib/game-zone/types";
import { DIFFICULTIES } from "@/lib/game-zone/types";
import { IslandMap } from "./island-map";
import { ChoiceQuestion, LettersQuestion, MatchBoard, OrderQuestion, QuestionMedia, TextQuestion } from "./questions";
import { play, readPref, savePref, startMusic, stopMusic } from "./sound";
import { Chest, Confetti, KeyIcon, KeyRibbon, TimerBar, useCountdown, XpPop } from "./ui";
import "./game-zone.css";

type Screen = "intro" | "setup" | "map" | "stageIntro" | "play" | "stageComplete" | "victory" | "results";
type Pop = { id: number; text: string; tone: "gold" | "blue" | "red" };

const ERRORS: Record<GzError, string> = {
  setup: "The Game Zone is not set up yet. Please try again later.",
  not_allowed: "Your account cannot play right now. Contact your teacher.",
  no_questions: "This unit has no questions yet. Choose another unit.",
  not_pending: "This question was already answered. Loading the next one…",
  not_active: "This adventure has ended.",
  not_found: "Adventure not found. Start a new one.",
  no_game: "This game is not available.",
  server: "Connection problem. Check your internet and try again.",
};

const noSubscribe = () => () => {};

function Ar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p dir="rtl" lang="ar" className={`font-sans text-sm text-white/65 ${className}`}>
      {children}
    </p>
  );
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

type BadgeMap = Record<string, Pick<GzBadgeInfo, "title" | "icon" | "description">>;
const toMap = (list: GzBadgeInfo[] | undefined): BadgeMap => Object.fromEntries((list ?? []).map((b) => [b.id, b]));

/**
 * One adventure game (The Lost Treasure, or any game made from it in the Game
 * Admin). Story, stages, units, rewards and badges come from the database.
 */
export function LostTreasureGame({ locale, initial, game }: { locale: string; initial: GzOverview; game: GzGameMeta }) {
  const isLT = game.id === GAME_ID;
  const story = {
    title: game.title,
    eyebrow: isLT ? STORY.eyebrow : "LEVEL-UP GAME ZONE",
    legend: game.instructions || (isLT ? STORY.legend : ""),
    legendAr: isLT ? STORY.legendAr : "",
    mission: game.description || (isLT ? STORY.mission : ""),
  };
  const unitNames = UNITS.map((u, i) => game.unit_titles?.[String(i + 1)] ?? u);
  const R = {
    correct: game.rewards?.correct ?? 10,
    speed: game.rewards?.speed ?? 5,
    combo: game.rewards?.combo ?? 15,
    every: game.rewards?.combo_every ?? 3,
    stage: game.rewards?.stage ?? 20,
    game: game.rewards?.game ?? 50,
  };
  const [badgeInfo, setBadgeInfo] = useState<BadgeMap>(() =>
    Object.fromEntries(initial.badges.filter((b) => b.title).map((b) => [b.badge, { title: b.title!, icon: b.icon ?? "🏅", description: b.description ?? "" }])),
  );
  const [active, setActive] = useState<GzSession | null>(initial.active);
  const [screen, setScreen] = useState<Screen>("intro");
  const [session, setSession] = useState<GzSession | null>(initial.active);
  const [round, setRound] = useState<GzRound | null>(null);
  const [answered, setAnswered] = useState(0);
  const [shown, setShown] = useState<GzAnswerResult | null>(null);
  const [last, setLast] = useState<GzAnswerResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [pops, setPops] = useState<Pop[]>([]);
  const [results, setResults] = useState<GzResults | null>(null);
  const [unit, setUnit] = useState(initial.active?.unit ?? 1);
  const [difficulty, setDifficulty] = useState<Difficulty>(initial.active?.difficulty ?? "easy");
  // Sound switches: the device's saved choice until the player changes it here.
  const savedSfx = useSyncExternalStore(noSubscribe, () => readPref("sfx"), () => true);
  const savedMusic = useSyncExternalStore(noSubscribe, () => readPref("music"), () => false);
  const [sfxChoice, setSfx] = useState<boolean | null>(null);
  const [musicChoice, setMusic] = useState<boolean | null>(null);
  const sfx = sfxChoice ?? savedSfx;
  const music = musicChoice ?? savedMusic;
  const popId = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => stopMusic(), []);
  useEffect(() => {
    if (music) startMusic();
    else stopMusic();
  }, [music]);
  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [screen]);

  const sound = useCallback((n: Parameters<typeof play>[0]) => play(n, sfx), [sfx]);
  const pop = (text: string, tone: Pop["tone"] = "gold") => {
    const id = ++popId.current;
    setPops((p) => [...p, { id, text, tone }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1200);
  };
  const fail = (code: GzError) => setError(ERRORS[code] ?? ERRORS.server);

  // ---- Flow ---------------------------------------------------------------
  const loadRound = useCallback(
    async (s: GzSession) => {
      setBusy(true);
      setError(null);
      const res = await nextRound(s.id);
      setBusy(false);
      if (!res.ok) return fail(res.error);
      setSession(res.data.session);
      const r = res.data.round;
      if (!r) {
        setScreen(res.data.session.stage > 5 ? "victory" : "map");
        return;
      }
      setRound(r);
      setAnswered(r.questions.filter((q) => q.answered).length);
      setShown(null);
      setExpired(false);
      setScreen("play");
    },
    [],
  );

  const startNew = async () => {
    sound("click");
    setBusy(true);
    setError(null);
    const res = await startAdventure(game.id, unit, difficulty, true);
    setBusy(false);
    if (!res.ok) return fail(res.error);
    setSession(res.data);
    setActive(res.data);
    setLast(null);
    setResults(null);
    setScreen("map");
  };

  const resume = async () => {
    if (!active) return;
    sound("click");
    setSession(active);
    if (active.has_pending) await loadRound(active);
    else setScreen("map");
  };

  const handle = (r: GzAnswerResult) => {
    setSession(r.session);
    setLast(r);
    if (r.new_badge_info?.length) setBadgeInfo((m) => ({ ...m, ...toMap(r.new_badge_info) }));
    setAnswered((n) => n + 1);
    if (r.correct) {
      sound(r.combo_hit ? "combo" : "correct");
      pop(`+${R.correct + (r.fast ? R.speed : 0)}`);
      if (r.fast && R.speed) setTimeout(() => pop(`⚡ speed +${R.speed}`, "blue"), 250);
      if (r.combo_hit && R.combo) setTimeout(() => pop(`🔥 combo +${R.combo}`, "gold"), 500);
    } else {
      sound("wrong");
    }
    if (r.game_complete) setActive(null);
  };

  const answerSingle = async (response: string[]) => {
    if (!session || !round || busy || shown) return;
    const q = round.questions.find((x) => !x.answered);
    if (!q) return;
    setBusy(true);
    const res = await submitAnswer(session.id, q.id, response, q.media?.has_example === true);
    setBusy(false);
    if (!res.ok) {
      if (res.error === "not_pending") return loadRound(session);
      return fail(res.error);
    }
    handle(res.data);
    setShown(res.data);
  };

  const answerPair = async (questionId: string, target: string) => {
    if (!session) return null;
    const res = await submitAnswer(session.id, questionId, target ? [target] : []);
    if (!res.ok) {
      fail(res.error);
      return null;
    }
    handle(res.data);
    return res.data;
  };

  const afterRound = () => {
    sound("click");
    if (last?.stage_complete) {
      sound("key");
      setScreen("stageComplete");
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
    if (!res.ok) return fail(res.error);
    setResults(res.data);
    if (res.data.badge_info?.length) setBadgeInfo((m) => ({ ...m, ...toMap(res.data.badge_info) }));
    setScreen("results");
  };

  // ---- Timer --------------------------------------------------------------
  const roundDone = !!round && answered >= round.questions.length;
  const isMatch = round?.questions[0]?.kind === "match";
  const timerOn = screen === "play" && !!round && !shown && !busy && !roundDone && !expired;
  const left = useCountdown(round?.time_limit ?? 30, timerOn, round ? `${round.round}` : "none", () => {
    if (isMatch) setExpired(true);
    else void answerSingle([]);
  });
  useEffect(() => {
    if (timerOn && left > 0 && left <= 5 && Number.isInteger(left)) sound("tick");
  }, [left, timerOn, sound]);

  // ---- Layout -------------------------------------------------------------
  const stages = stagesFrom(session?.stages ?? game.stages);
  const plan = session?.stage_plan?.length ? session.stage_plan : [1, 2, 3, 4, 5];
  const stageInfo = stages[Math.min(session?.stage ?? 1, 5) - 1];
  // Single-question rounds: the round object is not changed by answering, so this
  // stays the answered question while its feedback is shown.
  const playQuestion = round?.questions.find((q) => !q.answered);

  return (
    <div className="gz-root" ref={topRef}>
      <div className="relative mx-auto flex min-h-dvh max-w-5xl flex-col px-4 pb-10 sm:px-6">
        {/* Top bar */}
        <header className="flex flex-wrap items-center gap-3 py-4">
          <Link href={`/${locale}/games`} className="gz-btn gz-btn-ghost px-3 py-2 text-sm" aria-label="Back to the Game Zone">
            <span aria-hidden>←</span> <span className="hidden sm:inline">Game Zone</span>
          </Link>
          {session && screen !== "intro" && screen !== "setup" && <KeyRibbon keys={session.keys} total={plan.length} highlight={screen === "stageComplete" ? session.keys : null} />}
          <div className="ms-auto flex items-center gap-2">
            {session && screen !== "intro" && screen !== "setup" && (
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
            <button
              type="button"
              onClick={() => {
                setMusic(!music);
                savePref("music", !music);
              }}
              aria-pressed={music}
              className={`gz-btn gz-btn-ghost h-10 w-10 p-0 ${music ? "" : "opacity-50"}`}
              title={music ? "Music on" : "Music off"}
              aria-label="Music"
            >
              🎵
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-4 flex items-center gap-3 rounded-2xl border border-[#ef4d5a]/40 bg-[#ef4d5a]/15 px-4 py-3 text-sm">
            <span className="flex-1">{error}</span>
            <button type="button" className="font-bold underline" onClick={() => setError(null)}>
              OK
            </button>
          </div>
        )}

        <main className="flex flex-1 flex-col justify-center" dir="ltr">
          {screen === "intro" && (
            <section className="gz-rise grid items-center gap-8 md:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">{story.eyebrow}</p>
                <h1 className="gz-title mt-2 text-5xl leading-none sm:text-6xl">{story.title.toUpperCase()}</h1>
                {story.legend && <p className="mt-5 text-lg leading-relaxed text-white/85 italic">“{story.legend}”</p>}
                {story.legendAr && <Ar className="mt-2">{story.legendAr}</Ar>}
                <div className="gz-card mt-6 p-5">
                  <p className="text-sm font-black tracking-wider text-[#ffd84d] uppercase">Your mission</p>
                  {story.mission && <p className="mt-1 text-white/85">{story.mission}</p>}
                  <ul className="mt-4 grid grid-cols-2 gap-2 text-sm text-white/80 sm:grid-cols-3">
                    <li>✅ Correct answer: <b>+{R.correct} XP</b></li>
                    {R.speed > 0 && <li>⚡ Fast answer: <b>+{R.speed}</b></li>}
                    {R.combo > 0 && <li>🔥 {R.every} in a row: <b>+{R.combo}</b></li>}
                    {R.stage > 0 && <li>🗝️ Stage done: <b>+{R.stage}</b></li>}
                    {R.game > 0 && <li>🏆 {isLT ? "Treasure" : "Game finished"}: <b>+{R.game}</b></li>}
                    <li>💪 Mistakes cost <b>nothing</b></li>
                  </ul>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  {active && (
                    <button type="button" className="gz-btn gz-btn-gold" onClick={resume} disabled={busy}>
                      ▶ Continue adventure
                      <span className="text-xs font-bold opacity-70">
                        (stage {Math.min(active.stage, 5)} · {LEVELS[active.difficulty].label})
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
                  >
                    {active ? "New adventure" : "Start the adventure"}
                  </button>
                </div>
                {!initial.can_play && <p className="mt-4 text-sm text-[#ff8a94]">{ERRORS.not_allowed}</p>}
              </div>
              <div className="flex justify-center">
                <div className="gz-float">
                  <Chest className="h-56 w-56 drop-shadow-[0_20px_40px_rgba(241,201,86,0.35)] sm:h-72 sm:w-72" />
                </div>
              </div>
            </section>
          )}

          {screen === "setup" && (
            <section className="gz-rise">
              <h1 className="gz-title text-4xl">Prepare your expedition</h1>
              <Ar className="mt-1">اختر الوحدة ومستوى الصعوبة</Ar>

              <h2 className="mt-7 text-sm font-black tracking-wider text-[#8fb2ff] uppercase">1 · Choose a unit</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                {unitNames.map((name, i) => {
                  const n = i + 1;
                  const count = initial.units[String(n)] ?? 0;
                  return (
                    <button
                      key={n}
                      type="button"
                      disabled={!count}
                      onClick={() => setUnit(n)}
                      data-state={unit === n ? "selected" : count ? "idle" : "dim"}
                      className="gz-option text-sm"
                    >
                      <span className="block text-xs font-black text-[#8fb2ff]">UNIT {n}</span>
                      <span className="font-semibold">{name}</span>
                      {!count && <span className="mt-1 block text-[11px] text-white/50">Coming soon</span>}
                    </button>
                  );
                })}
              </div>

              <h2 className="mt-7 text-sm font-black tracking-wider text-[#8fb2ff] uppercase">2 · Choose your level</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                {DIFFICULTIES.map((d) => (
                  <button key={d} type="button" onClick={() => setDifficulty(d)} data-state={difficulty === d ? "selected" : "idle"} className="gz-option p-5">
                    <span className="text-2xl">{d === "easy" ? "🌴" : d === "medium" ? "🗺️" : "🔥"}</span>
                    <span className="mt-2 block text-xl font-black">{LEVELS[d].label}</span>
                    <span className="mt-1 block text-sm text-white/75">{LEVELS[d].blurb}</span>
                    <span className="mt-2 block text-xs font-bold text-[#ffd84d]">⏱ {LEVELS[d].seconds}s per question</span>
                    <Ar className="mt-2 text-xs">{LEVELS[d].hintAr}</Ar>
                  </button>
                ))}
              </div>

              {active && <p className="mt-5 text-sm text-[#ffd84d]">Starting a new adventure ends the one in progress. The XP you earned stays yours.</p>}
              <div className="mt-7 flex flex-wrap gap-3">
                <button type="button" className="gz-btn gz-btn-gold min-w-56" onClick={startNew} disabled={busy || !initial.can_play}>
                  {busy ? "Preparing…" : "Set sail ⛵"}
                </button>
                <button type="button" className="gz-btn gz-btn-ghost" onClick={() => setScreen("intro")}>
                  Back
                </button>
              </div>
            </section>
          )}

          {screen === "map" && session && (
            <section className="gz-rise">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-black tracking-[0.2em] text-[#8fb2ff]">
                    UNIT {session.unit} · {unitNames[session.unit - 1]?.toUpperCase()} · {LEVELS[session.difficulty].label.toUpperCase()}
                  </p>
                  <h1 className="gz-title text-3xl sm:text-4xl">The island map</h1>
                </div>
                <p className="text-sm text-white/70">Keys: {session.keys} / {plan.length}</p>
              </div>
              <div className="gz-card mt-4 overflow-hidden p-2 sm:p-3">
                <IslandMap
                  stage={session.stage}
                  plan={plan}
                  names={stages.map((s) => s.name)}
                  onOpen={() => {
                    sound("click");
                    setScreen("stageIntro");
                  }}
                />
              </div>
              <ol className="mt-4 grid gap-2 sm:grid-cols-5">
                {stages.map((s) => {
                  const inPlan = plan.includes(s.n);
                  const done = inPlan && s.n < session.stage;
                  const current = s.n === session.stage;
                  return (
                    <li key={s.n}>
                      <button
                        type="button"
                        disabled={!current}
                        onClick={() => setScreen("stageIntro")}
                        data-state={done ? "right" : current ? "selected" : "dim"}
                        className="gz-option h-full p-3 text-sm"
                      >
                        <span className="block text-xs font-black text-[#8fb2ff]">STAGE {s.n}</span>
                        <span className="font-bold">{s.name}</span>
                        <span className="block text-xs text-white/60">{!inPlan ? "— Not in this unit" : done ? "🗝️ Key collected" : current ? "▶ Open" : "🔒 Locked"}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              {session.stage <= 5 && (
                <div className="mt-6 flex justify-center">
                  <button type="button" className="gz-btn gz-btn-gold min-w-56" onClick={() => setScreen("stageIntro")}>
                    Go to stage {session.stage}
                  </button>
                </div>
              )}
            </section>
          )}

          {screen === "stageIntro" && session && (
            <section className="gz-rise mx-auto w-full max-w-2xl">
              <div className="gz-card p-6 sm:p-8">
                <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">
                  STAGE {Math.max(1, plan.indexOf(stageInfo.n) + 1)} OF {plan.length} · {stageInfo.type.toUpperCase()}
                </p>
                <h1 className="gz-title mt-1 text-4xl sm:text-5xl">{stageInfo.name}</h1>
                <p className="mt-2 font-semibold text-[#ffd84d]">{stageInfo.tagline}</p>
                <p className="mt-4 leading-relaxed text-white/85">{stageInfo.story}</p>
                <ul className="mt-5 space-y-2">
                  {stageInfo.howTo.map((h) => (
                    <li key={h} className="flex gap-2 text-white/90">
                      <span className="text-[#ffd84d]">◆</span>
                      {h}
                    </li>
                  ))}
                </ul>
                <Ar className="mt-3">{stageInfo.hintAr}</Ar>
                <div className="mt-6 flex items-start gap-3 rounded-2xl bg-white/5 p-4 text-sm">
                  <KeyIcon className="h-6 w-6 shrink-0 text-[#ffd84d]" />
                  <span className="min-w-0 flex-1">
                    Get <b>{stageInfo.need} correct answers</b> to win the golden key. A wrong answer brings a new question, so you can always finish.
                  </span>
                </div>
                <div className="mt-7 flex flex-wrap gap-3">
                  <button type="button" className="gz-btn gz-btn-gold min-w-48" disabled={busy} onClick={() => loadRound(session)}>
                    {busy ? "Loading…" : "Start the challenge"}
                  </button>
                  <button type="button" className="gz-btn gz-btn-ghost" onClick={() => setScreen("map")}>
                    Map
                  </button>
                </div>
              </div>
            </section>
          )}

          {screen === "play" && session && round && (
            <section className="mx-auto w-full max-w-3xl">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black tracking-[0.2em] text-[#8fb2ff]">STAGE {round.stage} · {stages[round.stage - 1].name.toUpperCase()}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-2.5 w-40 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Stage progress" aria-valuenow={session.stage_correct} aria-valuemax={session.stage_need}>
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#f1c956] to-[#ffd84d] transition-[width] duration-500"
                        style={{ width: `${Math.min(100, ((round.stage === session.stage ? session.stage_correct : session.stage_need) / Math.max(1, session.stage_need)) * 100)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-white/70">
                      {round.stage === session.stage ? session.stage_correct : session.stage_need}/{session.stage_need} for the key
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {session.combo >= 2 && <span className="gz-pop rounded-full bg-[#ef4d5a]/20 px-3 py-1 text-sm font-black text-[#ffb3ba]">🔥 x{session.combo}</span>}
                  <TimerBar left={left} total={round.time_limit} />
                </div>
              </div>

              <div className="gz-card gz-rise p-5 sm:p-8" key={round.round}>
                {!isMatch && playQuestion && <QuestionMedia media={playQuestion.media} />}
                {isMatch ? (
                  <MatchBoard round={round} expired={expired} onAnswer={answerPair} onFinished={afterRound} />
                ) : playQuestion?.kind === "letters" ? (
                  <LettersQuestion key={playQuestion.id} question={playQuestion} busy={busy} shown={shown} onSubmit={answerSingle} />
                ) : playQuestion?.kind === "text" ? (
                  <TextQuestion key={playQuestion.id} question={playQuestion} busy={busy} shown={shown} onSubmit={answerSingle} />
                ) : playQuestion?.kind === "order" ? (
                  <OrderQuestion key={playQuestion.id} question={playQuestion} busy={busy} shown={shown} onSubmit={answerSingle} />
                ) : playQuestion ? (
                  <ChoiceQuestion key={playQuestion.id} question={playQuestion} busy={busy} shown={shown} onSubmit={answerSingle} />
                ) : null}

                {shown && !isMatch && (
                  <div className={`gz-rise mt-6 rounded-2xl p-4 sm:p-5 ${shown.correct ? "bg-[#2fbf71]/15" : "bg-[#ef4d5a]/12"}`} aria-live="polite">
                    <p className="text-lg font-black">
                      {shown.correct ? "✓ Correct!" : left <= 0 && !shown.correct ? "⏱ Time's up!" : "✗ Not quite."}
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
                      <button type="button" className="gz-btn gz-btn-gold min-w-40" onClick={afterRound} disabled={busy} autoFocus>
                        Continue →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>
          )}

          {screen === "stageComplete" && session && last && (
            <section className="gz-rise mx-auto max-w-xl text-center">
              <Confetti />
              <div className="gz-key-fly mx-auto flex h-36 w-36 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff3b8,#f1c956_55%,#b8801a)] shadow-[0_0_60px_rgba(241,201,86,0.6)]">
                <KeyIcon className="h-20 w-20 text-[#5a3c00]" />
              </div>
              <p className="mt-6 text-xs font-black tracking-[0.25em] text-[#8fb2ff]">STAGE {last.completed_stage} COMPLETE</p>
              <h1 className="gz-title mt-1 text-4xl sm:text-5xl">Golden key {session.keys} of {plan.length}!</h1>
              <p className="mt-3 text-white/80">
                {stages[(last.completed_stage ?? 1) - 1].name} is behind you.{R.stage > 0 && <> <b className="text-[#ffd84d]">+{R.stage} points</b> stage bonus.</>}
              </p>
              <Ar className="mt-2">أحسنت! حصلت على مفتاح ذهبي جديد.</Ar>
              <div className="mt-6 flex justify-center gap-6 text-sm">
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
                      setScreen("map");
                    }
                  }}
                >
                  {last.game_complete ? "Open the treasure! 🗝️" : "Back to the map"}
                </button>
              </div>
            </section>
          )}

          {screen === "victory" && session && (
            <section className="gz-rise mx-auto max-w-2xl text-center">
              <Confetti count={110} />
              <div className="flex justify-center">
                <Chest open className="h-64 w-64 sm:h-80 sm:w-80" />
              </div>
              <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">{isLT ? "THE FINAL GUARDIAN IS DEFEATED" : "ALL STAGES COMPLETE"}</p>
              <h1 className="gz-title mt-1 text-4xl sm:text-6xl">{isLT ? "You found the Lost Treasure!" : `You finished ${game.title}!`}</h1>
              <Ar className="mt-2">{isLT ? "مبروك! لقد وجدت الكنز المفقود." : "مبروك! أنهيت اللعبة."}</Ar>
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
            <ResultsView
              results={results}
              stages={stages}
              badges={badgeInfo}
              locale={locale}
              onReplay={() => {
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

function ResultsView({
  results,
  locale,
  onReplay,
  stages,
  badges,
}: {
  results: GzResults;
  locale: string;
  onReplay: () => void;
  stages: ReturnType<typeof stagesFrom>;
  badges: BadgeMap;
}) {
  const s = results.session;
  const plan = s.stage_plan?.length ? s.stage_plan : [1, 2, 3, 4, 5];
  const total = s.correct + s.wrong;
  const accuracy = total ? Math.round((s.correct / total) * 100) : 0;
  const stagesDone = plan.filter((n) => n < s.stage).length;
  const tiles = [
    ["Total score", `${s.score}`, "⭐"],
    ["XP earned", `+${s.xp}`, "✨"],
    ["Correct answers", `${s.correct}`, "✅"],
    ["Incorrect answers", `${s.wrong}`, "❌"],
    ["Accuracy", `${accuracy}%`, "🎯"],
    ["Completion time", formatTime(results.seconds), "⏱"],
    ["Stages completed", `${stagesDone} / ${plan.length}`, "🗺️"],
    ["Keys collected", `${s.keys} / ${plan.length}`, "🗝️"],
    ["Best combo", `${s.best_combo}`, "🔥"],
  ] as const;
  const xp = results.xp_by_reason;
  return (
    <section className="gz-rise">
      <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">
        UNIT {s.unit} · {LEVELS[s.difficulty].label.toUpperCase()} · RESULTS
      </p>
      <h1 className="gz-title text-4xl">Your adventure report</h1>
      <Ar className="mt-1">تقرير مغامرتك: نتائجك وأخطاؤك مع التصحيح</Ar>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map(([label, value, icon]) => (
          <div key={label} className="gz-card p-4">
            <div className="text-xs font-bold tracking-wider text-white/60 uppercase">
              {icon} {label}
            </div>
            <div className="mt-1 text-3xl font-black text-[#ffd84d] tabular-nums">{value}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="gz-card p-4 text-sm">
          <p className="font-black">XP breakdown</p>
          <p className="mt-1 text-white/75">
            Answers {xp.correct ?? 0} · Speed {xp.speed ?? 0} · Combos {xp.combo ?? 0} · Stages {xp.stage ?? 0} · Treasure {xp.game ?? 0}
          </p>
          <p className="mt-2 text-xs text-white/55">XP is given once per achievement: replaying earns XP only for questions and goals you had not won before.</p>
        </div>
        <div className="gz-card p-4 text-sm">
          <p className="font-black">Badges</p>
          {results.badges.length ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {results.badges.map((b) => (
                <span key={b} className="rounded-full bg-white/10 px-3 py-1 font-bold">
                  {badgeLabel(b, badges).icon} {badgeLabel(b, badges).name}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-white/70">{s.wrong === 0 ? "—" : "Finish without a mistake to win the 💎 Perfect Explorer badge."}</p>
          )}
        </div>
      </div>

      <h2 className="mt-8 text-xl font-black">Learn from your mistakes</h2>
      {results.mistakes.length === 0 ? (
        <p className="gz-card mt-3 p-5 text-white/85">No mistakes. Perfect adventure! 💎</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {results.mistakes.map((m, i) => (
            <li key={i} className="gz-card p-4">
              <p className="text-xs font-black tracking-wider text-[#8fb2ff] uppercase">
                Stage {m.stage} · {stages[m.stage - 1]?.name}
              </p>
              <p className="mt-1 font-bold">{m.kind === "letters" ? m.clue : m.kind === "match" ? `Match: ${m.prompt}` : m.prompt}</p>
              <p className="mt-2 text-sm">
                <span className="text-[#ff8a94]">Your answer: {m.your_answer ?? "no answer (time)"}</span>
                <span className="mx-2 text-white/40">·</span>
                <span className="text-[#7be3a8]">Correct: {m.correct_answer}</span>
              </p>
              <p className="mt-1 text-sm text-white/75">{m.explanation}</p>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" className="gz-btn gz-btn-gold" onClick={onReplay}>
          Play again
        </button>
        <Link href={`/${locale}/games`} className="gz-btn gz-btn-ghost">
          Game Zone
        </Link>
      </div>
    </section>
  );
}
