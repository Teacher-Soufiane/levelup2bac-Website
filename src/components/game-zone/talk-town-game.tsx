"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { getResults, nextRound, startAdventure, submitAnswer } from "@/app/[locale]/games/actions";
import { badgeLabel } from "@/lib/game-zone/lost-treasure";
import { TALK_LEVELS, TOPIC_AR } from "@/lib/game-zone/talk-town";
import type { Difficulty, GzAnswerResult, GzBadgeInfo, GzDialogueInfo, GzError, GzGameMeta, GzOverview, GzPlace, GzQuestion, GzResults, GzRound, GzSession, GzTopic } from "@/lib/game-zone/types";
import { supabaseUrl } from "@/lib/supabase/env";
import { PlaceArt } from "./place-art";
import { readAvatar, saveAvatar, StudentAvatar, subscribeAvatar, type Avatar } from "./student-avatar";
import { personPhoto } from "@/lib/game-zone/talk-town-people";
import Image from "next/image";
import { play, readPref, savePref } from "./sound";
import { readVoicePref, saveVoicePref, say, speechSupported, stopSpeaking, warmUpVoices, type Gender } from "./speech";
import { Confetti, TimerBar, useCountdown, XpPop } from "./ui";
import "./game-zone.css";

/**
 * Talk Town: the student chooses a function, walks into a place and talks with
 * the person there. Each thing the character says is a question of the bank; the
 * student picks the right reply among three. The database serves the lines in
 * order, grades the replies and gives the XP (gz_start / gz_next_round /
 * gz_answer), as in the other games: no answer reaches the browser before the
 * student answers, and the right reply is only spoken after answering.
 */

type Screen = "avatar" | "town" | "places" | "walk" | "talk" | "outro" | "results";
type Pop = { id: number; text: string; tone: "gold" | "blue" | "red" };
type BadgeMap = Record<string, Pick<GzBadgeInfo, "title" | "icon" | "description">>;

const ERRORS: Record<GzError, string> = {
  setup: "The Game Zone is not set up yet. Please try again later.",
  not_allowed: "Your account cannot play right now. Contact your teacher.",
  no_questions: "There is no conversation for this function yet. Choose another place.",
  not_pending: "This line was already answered. Loading the next one…",
  not_active: "This conversation has ended.",
  not_found: "Conversation not found. Start a new one.",
  no_game: "This game is not available.",
  server: "Connection problem. Check your internet and try again.",
};

const noSubscribe = () => () => {};
const toMap = (list: GzBadgeInfo[] | undefined): BadgeMap => Object.fromEntries((list ?? []).map((b) => [b.id, b]));
const mediaUrl = (path?: string | null) => (path ? `${supabaseUrl}/storage/v1/object/public/game-media/${path}` : null);
const other = (g: Gender): Gender => (g === "female" ? "male" : "female");

function Ar({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p dir="rtl" lang="ar" className={`font-sans text-sm text-white/65 ${className}`}>
      {children}
    </p>
  );
}

/** Types a line letter by letter. Restarts when `resetKey` changes. */
function useTypewriter(text: string, cps: number, running: boolean, resetKey: string) {
  const [state, setState] = useState({ key: resetKey, n: 0 });
  let n = state.n;
  if (state.key !== resetKey) {
    setState({ key: resetKey, n: 0 });
    n = 0;
  }
  useEffect(() => {
    if (!running) return;
    const step = Math.max(1, Math.round(cps / 20));
    const t = setInterval(() => setState((s) => (s.n >= text.length ? s : { ...s, n: Math.min(text.length, s.n + step) })), 50);
    return () => clearInterval(t);
  }, [running, cps, text]);
  const shown = running ? Math.min(n, text.length) : text.length;
  return { shown: text.slice(0, shown), done: shown >= text.length, skip: () => setState({ key: resetKey, n: text.length }) };
}

export function TalkTownGame({ locale, initial, game }: { locale: string; initial: GzOverview; game: GzGameMeta }) {
  const R = { correct: game.rewards?.correct ?? 10, speed: game.rewards?.speed ?? 5, combo: game.rewards?.combo ?? 15, every: game.rewards?.combo_every ?? 3, stage: game.rewards?.stage ?? 20, game: game.rewards?.game ?? 50 };
  const topics: GzTopic[] = initial.topics ?? [];
  // Students see the functions they can practise now; the others are only named as "opening soon".
  const openTopics = topics.filter((t) => t.dialogues > 0);
  const soonTopics = topics.filter((t) => t.dialogues === 0);

  const [badgeInfo, setBadgeInfo] = useState<BadgeMap>(() =>
    Object.fromEntries(initial.badges.filter((b) => b.title).map((b) => [b.badge, { title: b.title!, icon: b.icon ?? "🏅", description: b.description ?? "" }])),
  );
  const [active, setActive] = useState<GzSession | null>(initial.active);
  const [screen, setScreen] = useState<Screen>("town");
  const [topic, setTopic] = useState<string | null>(initial.active?.topic ?? null);
  const [difficulty, setDifficulty] = useState<Difficulty>(initial.active?.difficulty ?? "easy");
  const [session, setSession] = useState<GzSession | null>(initial.active);
  const [round, setRound] = useState<GzRound | null>(null);
  const [scene, setScene] = useState<GzDialogueInfo | null>(null);
  const [shown, setShown] = useState<GzAnswerResult | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; retry?: () => void } | null>(null);
  const [pops, setPops] = useState<Pop[]>([]);
  const [results, setResults] = useState<GzResults | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const savedSfx = useSyncExternalStore(noSubscribe, () => readPref("sfx"), () => true);
  const savedVoice = useSyncExternalStore(noSubscribe, readVoicePref, () => true);
  const [sfxChoice, setSfx] = useState<boolean | null>(null);
  const [voiceChoice, setVoice] = useState<boolean | null>(null);
  const sfx = sfxChoice ?? savedSfx;
  const voiceOn = voiceChoice ?? savedVoice;
  const canSpeak = useSyncExternalStore(noSubscribe, speechSupported, () => false);
  // The student's character, saved on this device. "unknown" while the page is drawn on
  // the server; null in the browser when the student has not chosen yet.
  const avatarSaved = useSyncExternalStore(subscribeAvatar, readAvatar, () => "unknown" as const);
  const avatar: Avatar = avatarSaved === "boy" || avatarSaved === "girl" ? avatarSaved : "boy";
  const chooseAvatar = (kind: Avatar) => {
    sound("click");
    saveAvatar(kind);
    setScreen("town");
  };
  const popId = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const chatEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ block: "start" });
  }, [screen]);
  useEffect(() => {
    warmUpVoices();
    return () => stopSpeaking();
  }, []);

  const sound = useCallback((n: Parameters<typeof play>[0]) => play(n, sfx), [sfx]);
  const pop = (text: string, tone: Pop["tone"] = "gold") => {
    const id = ++popId.current;
    setPops((p) => [...p, { id, text, tone }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== id)), 1200);
  };
  const fail = (code: GzError, retry?: () => void) => setError({ text: ERRORS[code] ?? ERRORS.server, retry: code === "server" ? retry : undefined });
  const level = TALK_LEVELS[session?.difficulty ?? difficulty];
  const topicInfo = topics.find((t) => t.id === (session?.topic ?? topic));

  // ---- Flow ---------------------------------------------------------------
  async function loadRound(s: GzSession, fromStart = false) {
    setBusy(true);
    setError(null);
    const res = await nextRound(s.id);
    setBusy(false);
    if (!res.ok) return fail(res.error, () => void loadRound(s, fromStart));
    setSession(res.data.session);
    const r = res.data.round;
    if (!r) {
      // Nothing left to say: the visit is over.
      if (res.data.session.stage > 5) setScreen("outro");
      return;
    }
    const d = r.questions[0]?.dialogue ?? null;
    setRound(r);
    if (d) setScene(d);
    setShown(null);
    setPicked(null);
    setScreen(fromStart && d && d.step === 1 ? "walk" : "talk");
  }

  /** Goes to a place: starts its conversation, at the conversation's own level. */
  const startNew = async (place: GzPlace) => {
    if (!topic) return;
    sound("click");
    setBusy(true);
    setError(null);
    setDifficulty(place.difficulty);
    const res = await startAdventure(game.id, 0, place.difficulty, true, topic, place.id);
    setBusy(false);
    if (!res.ok) return fail(res.error, () => void startNew(place));
    setSession(res.data);
    setActive(res.data);
    setResults(null);
    setNewBadges([]);
    setScene(null);
    await loadRound(res.data, true);
  };

  const resume = async () => {
    if (!active) return;
    sound("click");
    setSession(active);
    setTopic(active.topic ?? null);
    setDifficulty(active.difficulty);
    await loadRound(active, true);
  };

  const question: GzQuestion | undefined = round?.questions.find((q) => !q.answered) ?? round?.questions[0];
  const npcGender: Gender = scene?.voice ?? "female";

  const answer = async (optionId: string | null) => {
    if (!session || !question || busy || shown) return;
    setBusy(true);
    setPicked(optionId);
    stopSpeaking();
    const res = await submitAnswer(session.id, question.id, optionId ? [optionId] : []);
    setBusy(false);
    if (!res.ok) {
      setPicked(null);
      if (res.error === "not_pending") return loadRound(session);
      return fail(res.error, () => void answer(optionId));
    }
    const r = res.data;
    setSession(r.session);
    setShown(r);
    if (r.new_badges.length) setNewBadges((b) => [...b, ...r.new_badges]);
    if (r.new_badge_info?.length) setBadgeInfo((m) => ({ ...m, ...toMap(r.new_badge_info) }));
    if (r.correct) {
      sound(r.combo_hit ? "combo" : "correct");
      pop(`+${R.correct + (r.fast ? R.speed : 0)}`);
      if (r.combo_hit && R.combo) setTimeout(() => pop(`🔥 +${R.combo}`, "gold"), 300);
      // The reply is spoken only now, after answering.
      if (voiceOn && r.answer) say(r.answer, { gender: avatarSaved === "girl" ? "female" : avatarSaved === "boy" ? "male" : other(npcGender), rate: level.rate });
    } else {
      sound("wrong");
    }
    if (r.game_complete) setActive(null);
  };

  const next = () => {
    sound("click");
    stopSpeaking();
    if (shown?.game_complete || shown?.stage_complete) {
      setScreen("outro");
      if (voiceOn && scene?.outro) say(scene.outro, { gender: npcGender, rate: level.rate });
      sound("victory");
    } else if (session) {
      void loadRound(session);
    }
  };

  const openResults = async () => {
    if (!session) return;
    sound("click");
    stopSpeaking();
    setBusy(true);
    const res = await getResults(session.id);
    setBusy(false);
    if (!res.ok) return fail(res.error, () => void openResults());
    setResults(res.data);
    if (res.data.badge_info?.length) setBadgeInfo((m) => ({ ...m, ...toMap(res.data.badge_info) }));
    setScreen("results");
  };

  // ---- The character speaks: typing + voice together ------------------------
  const talking = screen === "talk" && !!question && !question.answered && !shown;
  const line = question?.prompt ?? "";
  const typing = useTypewriter(line, level.cps, talking, question?.id ?? "none");
  const speakLine = useCallback(() => {
    if (!question) return;
    say(question.prompt, { gender: npcGender, rate: level.rate, audioUrl: mediaUrl(question.media?.audio) });
  }, [question, npcGender, level.rate]);
  useEffect(() => {
    if (talking && voiceOn) speakLine();
    // Speak once per line (not again when the voice is switched on mid-line).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question?.id, talking]);
  useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [question?.id, typing.done, shown]);

  // ---- Timer: starts once the line is fully written --------------------------
  const timerOn = talking && typing.done && !busy;
  const left = useCountdown(round?.time_limit ?? 40, timerOn, question?.id ?? "none", () => void answer(null));
  useEffect(() => {
    if (timerOn && left > 0 && left <= 5 && Number.isInteger(left)) sound("tick");
  }, [left, timerOn, sound]);

  const toggleVoice = () => {
    const on = !voiceOn;
    setVoice(on);
    saveVoicePref(on);
    if (!on) stopSpeaking();
  };

  const inGame = session && (screen === "walk" || screen === "talk" || screen === "outro");
  const steps = scene?.steps ?? 0;
  const step = question?.dialogue?.step ?? steps;

  return (
    <div className="gz-root" ref={topRef}>
      <div className="relative mx-auto flex min-h-dvh max-w-4xl flex-col px-4 pb-10 sm:px-6">
        <header className="flex flex-wrap items-center gap-3 py-4">
          {screen === "town" || screen === "results" ? (
            <Link href={`/${locale}/games`} className="gz-btn gz-btn-ghost px-3 py-2 text-sm" aria-label="Back to the Game Zone">
              <span aria-hidden>←</span> <span className="hidden sm:inline">Game Zone</span>
            </Link>
          ) : (
            <button
              type="button"
              className="gz-btn gz-btn-ghost px-3 py-2 text-sm"
              onClick={() => {
                stopSpeaking();
                setScreen("town");
              }}
              aria-label="Back to the town map"
            >
              <span aria-hidden>←</span> <span className="hidden sm:inline">Town map</span>
            </button>
          )}
          {inGame && steps > 0 && (
            <ol className="flex items-center gap-1.5" aria-label={`Line ${step} of ${steps}`}>
              {Array.from({ length: steps }, (_, i) => (
                <li key={i} className={`h-2.5 w-6 rounded-full ${i + 1 < step || screen === "outro" ? "bg-[#2fbf71]" : i + 1 === step ? "bg-[#ffd84d]" : "bg-white/15"}`} />
              ))}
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
            {canSpeak && (
              <button type="button" onClick={toggleVoice} aria-pressed={voiceOn} className="gz-btn gz-btn-ghost h-10 px-3 text-sm" title={voiceOn ? "Voices on" : "Voices off"}>
                {voiceOn ? "🗣️" : "🤐"}
                <span className="sr-only">Voices</span>
              </button>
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

        <main className="flex flex-1 flex-col" dir="ltr">
          {/* ---- Choose your character (first visit, or "Change character") ---- */}
          {(screen === "avatar" || (screen === "town" && avatarSaved === null)) && (
            <section className="gz-rise mx-auto w-full max-w-2xl text-center">
              <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">TALK TOWN</p>
              <h1 className="gz-title mt-2 text-4xl sm:text-5xl">Choose your character</h1>
              <p className="mt-3 text-white/80">This is you in Talk Town. You can change it later.</p>
              <Ar className="mt-1">اختر شخصيتك في المدينة. يمكنك تغييرها لاحقاً.</Ar>
              <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6">
                {(
                  [
                    ["boy", "Boy", "ولد"],
                    ["girl", "Girl", "بنت"],
                  ] as const
                ).map(([kind, label, ar]) => (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => chooseAvatar(kind)}
                    aria-pressed={avatarSaved === kind}
                    className="gz-card tt-place tt-avatar flex flex-col items-center gap-2 p-5 sm:p-7"
                  >
                    <StudentAvatar kind={kind} title={label} className="h-56 w-auto sm:h-72" />
                    <span className="text-2xl font-black">{label}</span>
                    <span dir="rtl" lang="ar" className="text-sm text-white/60">
                      {ar}
                    </span>
                    {avatarSaved === kind && <span className="rounded-full bg-[#ffd84d] px-3 py-0.5 text-xs font-black text-[#0a1a47]">✓ You</span>}
                  </button>
                ))}
              </div>
              {screen === "avatar" && avatarSaved !== null && (
                <button
                  type="button"
                  className="gz-btn gz-btn-ghost mt-7"
                  onClick={() => {
                    sound("click");
                    setScreen("town");
                  }}
                >
                  ← Back to the town map
                </button>
              )}
            </section>
          )}

          {/* ---- The town map: choose a function ---- */}
          {screen === "town" && avatarSaved !== null && (
            <section className="gz-rise">
              <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff]">LEVEL-UP GAME ZONE · FUNCTIONS</p>
              <h1 className="gz-title mt-2 text-5xl leading-none sm:text-6xl">{game.title.toUpperCase()}</h1>
              {game.description && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/85">{game.description}</p>}
              <Ar className="mt-2">اختر وظيفة تواصلية، ادخل المكان وتحدث مع الشخص الذي تلتقيه باستعمال التعبير المناسب.</Ar>
              <button
                type="button"
                className="gz-btn gz-btn-ghost mt-4 h-auto gap-2 py-1.5 ps-2 pe-4 text-sm"
                onClick={() => {
                  sound("click");
                  setScreen("avatar");
                }}
              >
                <StudentAvatar kind={avatar} face className="h-9 w-9" />
                Change character
              </button>
              <div className="mt-5 flex flex-wrap gap-3 text-sm text-white/80">
                <span className="rounded-full bg-white/10 px-3 py-1">💬 Right reply: <b>+{R.correct} XP</b></span>
                {R.combo > 0 && <span className="rounded-full bg-white/10 px-3 py-1">🔥 {R.every} in a row: <b>+{R.combo}</b></span>}
                {R.game > 0 && <span className="rounded-full bg-white/10 px-3 py-1">🏁 Conversation finished: <b>+{R.stage + R.game}</b></span>}
                <span className="rounded-full bg-white/10 px-3 py-1">💪 Mistakes cost <b>nothing</b></span>
              </div>
              {active && (
                <button type="button" className="gz-btn gz-btn-gold mt-6" onClick={resume} disabled={busy}>
                  ▶ Continue: {active.place ? `${active.place} · ` : ""}
                  {active.topic_title ?? "your conversation"}
                </button>
              )}
              <h2 className="mt-8 text-sm font-black tracking-wider text-white/70 uppercase">What do you want to practise?</h2>
              <Ar className="mt-1">اختر الوظيفة التواصلية، ثم المكان الذي ستتحدث فيه</Ar>
              {openTopics.length > 0 ? (
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {openTopics.map((t) => {
                    const n = t.places?.length ?? t.dialogues;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => {
                            sound("click");
                            setTopic(t.id);
                            setScreen("places");
                          }}
                          className="gz-card tt-place flex h-full w-full items-start gap-3 p-4 text-start"
                        >
                          <span className="text-4xl leading-none" aria-hidden>
                            {t.icon}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block leading-snug font-bold">{t.title}</span>
                            {TOPIC_AR[t.id] && (
                              <span dir="rtl" lang="ar" className="mt-1 block text-xs text-white/60">
                                {TOPIC_AR[t.id]}
                              </span>
                            )}
                            <span className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/55">
                              📍 {n} place{n > 1 ? "s" : ""}
                              {t.done && <span className="rounded-full bg-[#2fbf71]/25 px-2 text-[#6fd3a8]">✓ practised</span>}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 text-white/70">The conversations are being prepared. Come back soon!</p>
              )}
              {soonTopics.length > 0 && (
                <p className="mt-6 text-sm text-white/50">
                  <span className="font-bold text-white/65">Opening soon:</span> {soonTopics.map((t) => t.title).join(" · ")}
                </p>
              )}
            </section>
          )}

          {/* ---- Choose a place ---- */}
          {screen === "places" && topicInfo && (
            <section className="gz-rise">
              <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff] uppercase">
                {topicInfo.icon} Function
              </p>
              <h1 className="gz-title mt-1 text-3xl sm:text-4xl">{topicInfo.title}</h1>
              {topicInfo.description && <p className="mt-2 max-w-2xl text-white/80">{topicInfo.description}</p>}
              {TOPIC_AR[topicInfo.id] && <Ar className="mt-1">{TOPIC_AR[topicInfo.id]}</Ar>}
              <h2 className="mt-6 text-sm font-black tracking-wider text-white/70 uppercase">Where do you want to go?</h2>
              <Ar className="mt-1">اختر المكان الذي ستجري فيه المحادثة</Ar>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(topicInfo.places ?? []).map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => void startNew(p)} disabled={busy} className="gz-card tt-place flex h-full w-full flex-col overflow-hidden p-0 text-start disabled:opacity-60">
                      <span className="block bg-[radial-gradient(300px_140px_at_50%_0%,rgba(47,107,255,0.35),transparent)] px-6 pt-4">
                        <PlaceArt place={p.place} className="mx-auto block w-full max-w-[15rem]" />
                      </span>
                      <span className="block flex-1 p-4 pt-3">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="text-xl font-black">{p.place}</span>
                          {p.done && <span className="rounded-full bg-[#2fbf71]/25 px-2 text-xs text-[#6fd3a8]">✓ visited</span>}
                        </span>
                        <span className="mt-1 block font-semibold text-[#ffd84d]">{p.title}</span>
                        <span className="mt-2 flex items-center gap-2 text-sm text-white/75">
                          <Person id={p.id} icon={p.character_icon} name={p.character} size={40} />
                          {p.character}
                        </span>
                        <span className="mt-2 flex flex-wrap items-center gap-2 text-xs text-white/60">
                          <span className="rounded-full bg-white/10 px-2 py-0.5 font-bold text-white/85">
                            {TALK_LEVELS[p.difficulty].icon} {TALK_LEVELS[p.difficulty].label}
                          </span>
                          💬 {p.lines} lines
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
              {busy && <p className="mt-4 font-bold text-white/70">🚶 Walking…</p>}
              {!canSpeak && <p className="mt-4 text-sm text-white/60">Your browser cannot speak the lines: read them on the screen.</p>}
              <button
                type="button"
                className="gz-btn gz-btn-ghost mt-7"
                onClick={() => {
                  sound("click");
                  setScreen("town");
                }}
              >
                🗺️ Choose another function
              </button>
            </section>
          )}

          {/* ---- Walking in ---- */}
          {screen === "walk" && scene && (
            <section className="gz-rise mx-auto w-full max-w-2xl">
              <div className="tt-street mt-2" aria-hidden>
                <div className="tt-walker">
                  <StudentAvatar kind={avatar} walking className="h-36 w-auto drop-shadow-[0_6px_6px_rgba(0,0,0,0.35)]" />
                </div>
                <div className="tt-door">
                  <PlaceArt place={scene.place} className="w-full" />
                </div>
              </div>
              <p className="mt-5 text-xs font-black tracking-[0.25em] text-[#8fb2ff] uppercase">{scene.place}</p>
              <h1 className="gz-title mt-1 text-3xl sm:text-4xl">{scene.title}</h1>
              {scene.intro && <p className="mt-3 text-lg text-white/85">{scene.intro}</p>}
              <div className="mt-4 flex items-center gap-4">
                <Person id={scene.id} icon={scene.character_icon} name={scene.character} size={88} />
                <p className="text-white/70">
                  You meet <b className="text-white">{scene.character}</b>.
                </p>
              </div>
              <div className="gz-card mt-5 p-4 text-sm text-white/80">
                <p>👂 Listen and read what {scene.character.split(",")[0]} says, then choose your reply.</p>
                <Ar className="mt-1">استمع واقرأ ما يقوله الشخص، ثم اختر ردك المناسب.</Ar>
              </div>
              <button
                type="button"
                className="gz-btn gz-btn-gold mt-6 min-w-56"
                onClick={() => {
                  sound("click");
                  setScreen("talk");
                }}
              >
                💬 Start talking
              </button>
            </section>
          )}

          {/* ---- The conversation ---- */}
          {screen === "talk" && question && (
            <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
              {scene && (
                <div className="gz-card flex items-center gap-3 p-3">
                  <Person id={scene.id} icon={scene.character_icon} name={scene.character} size={52} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black">{scene.character}</p>
                    <p className="text-xs text-white/60">
                      {scene.place_icon} {scene.place} · {scene.title}
                    </p>
                  </div>
                  {canSpeak && (
                    <button type="button" className="gz-btn gz-btn-ghost h-10 px-3 text-sm" onClick={speakLine} disabled={!voiceOn && !question.media?.audio} title="Listen again">
                      🔁<span className="sr-only">Listen again</span>
                    </button>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-1 flex-col gap-3" aria-live="polite">
                {(question.dialogue?.history ?? []).map((h, i) => (
                  <div key={i} className="flex flex-col gap-2 opacity-70">
                    <p className="tt-bubble tt-bubble-npc">{h.npc}</p>
                    <p className="tt-bubble tt-bubble-me" data-state={h.correct ? "right" : undefined}>
                      {h.reply}
                    </p>
                  </div>
                ))}
                <div className="flex items-end gap-2">
                  <Person id={scene?.id} icon={scene?.character_icon} size={36} />
                  <p className={`tt-bubble tt-bubble-npc text-lg font-semibold ${typing.done ? "" : "tt-caret"}`} onClick={typing.skip}>
                    {typing.shown}
                  </p>
                </div>

                {shown && (
                  <div className="flex flex-col items-end gap-2">
                    {shown.correct ? (
                      <p className="tt-bubble tt-bubble-me gz-pop text-lg" data-state="right">
                        {shown.answer}
                      </p>
                    ) : (
                      <>
                        {picked && (
                          <p className="tt-bubble tt-bubble-me" data-state="wrong">
                            {question.payload.options?.find((o) => o.id === picked)?.text}
                          </p>
                        )}
                        <p className="tt-bubble tt-bubble-me text-lg" data-state="right">
                          <span className="block text-xs font-black tracking-wider uppercase opacity-80">Better reply</span>
                          {shown.answer}
                        </p>
                      </>
                    )}
                    <div className={`w-full rounded-2xl border px-4 py-3 text-sm ${shown.correct ? "border-[#2fbf71]/50 bg-[#2fbf71]/10" : "border-[#ef4d5a]/40 bg-[#ef4d5a]/10"}`}>
                      <p className="font-black">{shown.correct ? (shown.fast ? "⚡ Quick and right!" : "✅ Well said!") : picked ? "❌ Not the best reply." : "⏰ Time's up."}</p>
                      {shown.explanation && <p className="mt-1 text-white/85">{shown.explanation}</p>}
                    </div>
                    <button type="button" className="gz-btn gz-btn-gold mt-1 min-w-48" onClick={next} disabled={busy}>
                      {shown.game_complete || shown.stage_complete ? "Finish the conversation" : "Continue ▶"}
                    </button>
                  </div>
                )}
                <div ref={chatEnd} />
              </div>

              {!shown && (
                <div className="mt-4">
                  {typing.done ? (
                    <>
                      <div className="mb-2 flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-white/75">What do you say?</p>
                        <TimerBar left={left} total={round?.time_limit ?? 40} />
                      </div>
                      <div className="grid gap-2">
                        {(question.payload.options ?? []).map((o) => (
                          <button
                            key={o.id}
                            type="button"
                            className="gz-option text-start"
                            data-state={picked === o.id ? "selected" : undefined}
                            disabled={busy}
                            onClick={() => void answer(o.id)}
                          >
                            <span aria-hidden className="me-2">
                              <StudentAvatar kind={avatar} face className="inline h-6 w-6 align-[-6px]" />
                            </span>
                            {o.text}
                          </button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <button type="button" className="text-sm font-bold text-white/60 underline" onClick={typing.skip}>
                      Show the whole line
                    </button>
                  )}
                </div>
              )}
            </section>
          )}

          {/* ---- The end of the conversation ---- */}
          {screen === "outro" && (
            <section className="gz-rise relative mx-auto w-full max-w-2xl text-center">
              <Confetti />
              <div className="flex items-end justify-center gap-4" aria-hidden>
                <StudentAvatar kind={avatar} className="h-36 w-auto" />
                <Person id={scene?.id} icon={scene?.character_icon} size={112} />
              </div>
              {scene?.outro && <p className="tt-bubble tt-bubble-npc mx-auto mt-5 text-lg font-semibold">{scene.outro}</p>}
              <h1 className="gz-title mt-6 text-4xl">Conversation complete!</h1>
              {session && (
                <p className="mt-2 text-white/80">
                  {session.correct} good {session.correct === 1 ? "reply" : "replies"} out of {session.correct + session.wrong}
                </p>
              )}
              {newBadges.length > 0 && (
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  {newBadges.map((b) => (
                    <div key={b} className="gz-card px-4 py-3">
                      <div className="text-3xl">{badgeLabel(b, badgeInfo).icon}</div>
                      <div className="text-sm font-black">{badgeLabel(b, badgeInfo).name}</div>
                    </div>
                  ))}
                </div>
              )}
              <button type="button" className="gz-btn gz-btn-gold mt-8 min-w-56" onClick={openResults} disabled={busy}>
                {busy ? "Loading…" : "See my results"}
              </button>
            </section>
          )}

          {screen === "results" && results && (
            <TalkResults
              results={results}
              topic={topics.find((t) => t.id === results.session.topic)}
              locale={locale}
              onAgain={() => {
                sound("click");
                setSession(null);
                setTopic(results.session.topic ?? topic);
                setScreen("places");
              }}
              onTown={() => {
                sound("click");
                setSession(null);
                setScreen("town");
              }}
            />
          )}
        </main>
      </div>
    </div>
  );
}

function TalkResults({ results, topic, locale, onAgain, onTown }: { results: GzResults; topic?: GzTopic; locale: string; onAgain: () => void; onTown: () => void }) {
  const s = results.session;
  const total = s.correct + s.wrong;
  const accuracy = total ? Math.round((s.correct / total) * 100) : 0;
  return (
    <section className="gz-rise mx-auto w-full max-w-2xl">
      <p className="text-xs font-black tracking-[0.25em] text-[#8fb2ff] uppercase">
        {topic ? `${topic.icon} ` : ""}{s.place ?? "Talk Town"} · {TALK_LEVELS[s.difficulty].label}
      </p>
      <h1 className="gz-title mt-1 text-4xl">Conversation report</h1>
      {topic && <p className="mt-1 text-white/75">{topic.title}</p>}
      <div className="mt-5 grid grid-cols-3 gap-3">
        {[
          ["⭐ Points", s.score],
          ["🎯 Good replies", `${accuracy}%`],
          ["✨ XP", `+${s.xp}`],
        ].map(([k, v]) => (
          <div key={k as string} className="gz-card p-4">
            <div className="text-xs font-bold text-white/60 uppercase">{k}</div>
            <div className="mt-1 text-2xl font-black text-[#ffd84d] tabular-nums">{v}</div>
          </div>
        ))}
      </div>
      {s.xp === 0 && <p className="mt-3 text-sm text-white/60">You already earned the XP for these lines: practice makes perfect!</p>}

      {results.mistakes.length > 0 ? (
        <div className="mt-6">
          <h2 className="text-sm font-black tracking-wider text-white/70 uppercase">Remember these replies</h2>
          <ul className="mt-3 space-y-3">
            {results.mistakes.map((m, i) => (
              <li key={i} className="gz-card p-4">
                <p className="tt-bubble tt-bubble-npc">{m.prompt}</p>
                <p className="mt-2 text-sm">
                  {m.your_answer ? (
                    <>
                      You said: <span className="text-[#ff8a94] line-through">{m.your_answer}</span>
                      <br />
                    </>
                  ) : (
                    <span className="text-white/60">No reply (time). </span>
                  )}
                  Better: <b className="text-[#6fd3a8]">{m.correct_answer}</b>
                </p>
                {m.explanation && <p className="mt-1 text-sm text-white/75">{m.explanation}</p>}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="gz-card mt-6 p-5 text-center font-bold">💎 A perfect conversation: every reply was right!</p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" className="gz-btn gz-btn-gold min-w-48" onClick={onAgain}>
          📍 Another place
        </button>
        <button type="button" className="gz-btn gz-btn-ghost" onClick={onTown}>
          🗺️ Another function
        </button>
        <Link href={`/${locale}/games`} className="gz-btn gz-btn-ghost">
          Game Zone
        </Link>
      </div>
    </section>
  );
}

/** The person of a conversation: their round picture, or their emoji when there is none. */
function Person({ id, icon, name, size }: { id?: string | null; icon?: string; name?: string; size: number }) {
  const photo = personPhoto(id);
  if (!photo) {
    return (
      <span className="inline-flex shrink-0 items-center justify-center leading-none" style={{ width: size, height: size, fontSize: size * 0.8 }} aria-hidden>
        {icon ?? "🙂"}
      </span>
    );
  }
  return (
    <Image
      src={photo}
      alt={name ?? ""}
      width={size}
      height={size}
      unoptimized
      className="shrink-0 rounded-full bg-white/10 ring-2 ring-white/25"
      style={{ width: size, height: size }}
    />
  );
}
