"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Player } from "player.js";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { answerVideoQuestion, recordVideoProgress, type VideoAnswerResult } from "@/app/[locale]/lessons/actions";
import { QuestionInput, describeAnswer, type QuestionView } from "./question-input";
import { ProtectedFrame, type WatermarkInfo } from "./protected-frame";
import { SPEEDS, VideoControls } from "./video-controls";

const RATE_KEY = "video-rate";

export type Checkpoint = QuestionView & { at: number };

type Props = {
  lessonId: string;
  src: string;
  title: string;
  watermark: WatermarkInfo;
  checkpoints: Checkpoint[];
  answeredIds: string[];
  resumeAt: number;
  completed: boolean;
  /** Course setting: open this activity when the video ends. */
  autoNextHref?: string | null;
  labels: Dictionary["quiz"];
};

const HEARTBEAT_MS = 10_000;

function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * The lesson video with questions that pop up at set moments. The video pauses
 * at each unanswered question and won't go past it until the student answers;
 * skipping ahead brings them back to the question. Watch time is sent to the
 * server every few seconds (the server caps it by real elapsed time).
 *
 * The student's email and ID jump around the video as a watermark (see
 * ProtectedFrame). It discourages sharing recordings but cannot prevent them.
 */
export function InteractiveVideo({ lessonId, src, title, watermark, checkpoints, answeredIds, resumeAt, completed, autoNextHref, labels }: Props) {
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // In full screen the question shows on top of the video, inside the full-screen frame.
  const [full, setFull] = useState(false);
  const playerRef = useRef<Player | null>(null);
  // Keep the first signed link: a page refresh signs a new one, which would reload the player.
  const [frameSrc] = useState(src);
  const [lib, setLib] = useState<typeof import("player.js").default | null>(null);

  const [answered, setAnswered] = useState<string[]>(answeredIds);
  const [active, setActive] = useState<Checkpoint | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<VideoAnswerResult | null>(null);
  const [sending, setSending] = useState(false);
  const [duration, setDuration] = useState(0);
  const [rate, setRate] = useState(1);
  // The double-tap zones appear once the video has played: the first start is the player's own button.
  const [started, setStarted] = useState(false);

  // Mutable mirrors read inside player callbacks.
  const answeredRef = useRef(new Set(answeredIds));
  const nextRef = useRef(autoNextHref ?? null);
  const activeRef = useRef<Checkpoint | null>(null);
  const playing = useRef(false);
  const lastTime = useRef<number | null>(null);
  const position = useRef(resumeAt);
  const sentPosition = useRef(resumeAt);
  const pending = useRef(0);
  const durationRef = useRef(0);
  const completedRef = useRef(completed);

  const sorted = useMemo(() => [...checkpoints].sort((a, b) => a.at - b.at), [checkpoints]);
  const sortedRef = useRef(sorted);
  useEffect(() => {
    sortedRef.current = sorted;
  }, [sorted]);

  const flush = useCallback(async () => {
    const delta = Math.floor(pending.current);
    if (delta < 1 && Math.abs(position.current - sentPosition.current) < 1) return;
    pending.current -= delta;
    sentPosition.current = position.current;
    const res = await recordVideoProgress(lessonId, position.current, delta, durationRef.current);
    if (res.completed && !completedRef.current) {
      completedRef.current = true;
      router.refresh();
    }
  }, [lessonId, router]);

  const openQuestion = useCallback((q: Checkpoint) => {
    activeRef.current = q;
    setActive(q);
    setDraft([]);
    setFeedback(null);
    requestAnimationFrame(() => panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }));
  }, []);

  // Load player.js in the browser, then render the iframe so the player hears its "ready".
  useEffect(() => {
    let cancelled = false;
    import("player.js").then((mod) => {
      if (!cancelled) setLib(() => (mod.default ?? (mod as unknown as typeof mod.default)));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!lib || !iframeRef.current) return;
    const player = new lib.Player(iframeRef.current);
    playerRef.current = player;

    const firstUnanswered = () => sortedRef.current.find((q) => !answeredRef.current.has(q.id));

    player.on("ready", () => {
      // Keep the student's chosen speed from one video to the next.
      const saved = Number(localStorage.getItem(RATE_KEY));
      if (SPEEDS.includes(saved) && saved !== 1) {
        player.send({ method: "setPlaybackRate", value: saved });
        setRate(saved);
      }
      player.getDuration((d) => {
        if (d > 0) {
          durationRef.current = d;
          setDuration(d);
        }
      });
      const first = firstUnanswered();
      const start = first ? Math.min(resumeAt, first.at) : resumeAt;
      if (start > 3) player.setCurrentTime(start);

      player.on("timeupdate", ({ seconds, duration: d }) => {
        if (d > 0 && Math.abs(d - durationRef.current) > 0.5) {
          durationRef.current = d;
          setDuration(d);
        }
        const prev = lastTime.current;
        // Count only normal playback (small forward steps), not seeks.
        if (playing.current && prev !== null && seconds > prev && seconds - prev < 2.5) pending.current += seconds - prev;
        lastTime.current = seconds;
        position.current = seconds;

        if (activeRef.current) return;
        const due = firstUnanswered();
        if (due && seconds >= due.at - 0.25) {
          player.pause();
          if (seconds > due.at + 1.5) player.setCurrentTime(due.at);
          openQuestion(due);
        }
      });
      // Keep the menu in step if the speed changes inside the player (keyboard < >).
      player.on("playbackratechange", (r) => {
        if (typeof r === "number" && r > 0) setRate(r);
      });
      player.on("play", () => {
        playing.current = true;
        setStarted(true);
        if (activeRef.current) player.pause();
      });
      player.on("pause", () => {
        playing.current = false;
        void flush();
      });
      player.on("ended", () => {
        playing.current = false;
        void flush().then(() => {
          if (nextRef.current && !activeRef.current) router.push(nextRef.current);
        });
      });
    });

    const timer = setInterval(() => void flush(), HEARTBEAT_MS);
    const onHide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onHide);
      void flush();
      playerRef.current = null;
    };
    // resumeAt is only used once, when the player becomes ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lib, flush, openQuestion]);


  function skip(seconds: number) {
    const player = playerRef.current;
    if (!player || activeRef.current) return;
    const end = durationRef.current > 0 ? durationRef.current - 0.5 : Infinity;
    const to = Math.max(0, Math.min(end, position.current + seconds));
    position.current = to;
    // A skip forward still stops at the next unanswered question (see timeupdate).
    player.setCurrentTime(to);
  }

  function togglePlay() {
    const player = playerRef.current;
    if (!player || activeRef.current) return;
    player.getPaused((paused) => (paused ? player.play() : player.pause()));
  }

  function changeRate(next: number) {
    setRate(next);
    playerRef.current?.send({ method: "setPlaybackRate", value: next });
    try {
      localStorage.setItem(RATE_KEY, String(next));
    } catch {}
  }

  async function check() {
    if (!active) return;
    setSending(true);
    const res = await answerVideoQuestion(active.id, draft);
    setSending(false);
    setFeedback(res);
    if (!("error" in res)) {
      answeredRef.current.add(active.id);
      setAnswered((a) => [...a, active.id]);
    }
  }

  // Questions set at the same moment form one quick review: Next goes through them,
  // Skip test leaves the rest (recorded as not answered, 0 points) and plays on.
  const group = active ? sorted.filter((q) => Math.abs(q.at - active.at) < 1) : [];
  const groupIndex = active ? group.findIndex((q) => q.id === active.id) : -1;
  const nextInGroup = active ? group.slice(groupIndex + 1).find((q) => !answeredRef.current.has(q.id)) ?? null : null;
  const isTest = group.length > 1;

  async function skipTest() {
    const rest = group.filter((q) => !answeredRef.current.has(q.id));
    setSending(true);
    const results = await Promise.all(rest.map((q) => answerVideoQuestion(q.id, [])));
    setSending(false);
    const done = rest.filter((_, i) => !("error" in results[i])).map((q) => q.id);
    done.forEach((id) => answeredRef.current.add(id));
    setAnswered((a) => [...a, ...done]);
    if (done.length < rest.length) {
      setFeedback({ error: true });
      return;
    }
    resume();
  }

  function resume() {
    activeRef.current = null;
    setActive(null);
    setFeedback(null);
    setDraft([]);
    playerRef.current?.play();
  }

  const canCheck = draft.some((v) => v.trim() !== "");
  const result = feedback && !("error" in feedback) ? feedback : null;

  const panel = active && (
    <div
      ref={panelRef}
      className={full
        ? "video-question-wrap absolute inset-0 z-40 flex overflow-y-auto bg-navy-950/80 p-4 backdrop-blur-sm sm:p-6"
        : "video-question-wrap mt-3 md:absolute md:inset-0 md:mt-0 md:flex md:items-center md:justify-center md:overflow-y-auto md:rounded-2xl md:bg-navy-950/80 md:p-6 md:backdrop-blur-sm"}
    >
      <section
        role="dialog"
        aria-modal="false"
        aria-labelledby="video-question-title"
        className="video-question m-auto w-full max-w-xl rounded-2xl border border-line bg-white p-5 shadow-card"
      >
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-crimson-600">
          <span className="rounded-full bg-crimson-50 px-2 py-0.5">{isTest ? labels.reviewTitle : labels.videoQuestion}</span>
          <span className="font-mono text-muted" dir="ltr">
            {clock(active.at)}
          </span>
          {isTest && (
            <span className="ms-auto font-mono normal-case text-muted" dir="ltr">
              {groupIndex + 1}/{group.length}
            </span>
          )}
        </p>
        {isTest && groupIndex === 0 && !result && <p className="mt-2 text-sm font-medium text-teal-700">{labels.reviewLead}</p>}
        <h3 id="video-question-title" className="mt-2 text-lg font-semibold text-navy-900" dir="auto">
          {active.prompt}
        </h3>
        <div className="mt-4">
          <QuestionInput question={active} value={draft} onChange={setDraft} disabled={Boolean(result) || sending} labels={labels} />
        </div>

        {feedback && "error" in feedback && (
          <p role="alert" className="mt-3 text-sm text-crimson-700">
            {labels.error}
          </p>
        )}
        {result && (
          <div
            role="status"
            className={`video-feedback mt-4 rounded-xl px-4 py-3 text-sm ${result.correct ? "bg-teal-50 text-teal-800" : "bg-crimson-50 text-crimson-700"}`}
          >
            <p className="font-semibold">{result.correct ? labels.correct : labels.incorrect}</p>
            {!result.correct && result.answer.length > 0 && (
              <p className="mt-1">
                {labels.correctAnswer} <span dir="auto">{describeAnswer(active, result.answer, labels)}</span>
              </p>
            )}
            {result.explanation && (
              <p className="mt-1 text-ink" dir="auto">
                {result.explanation}
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          {isTest && (result ? nextInGroup : true) ? (
            <button
              onClick={skipTest}
              disabled={sending}
              className="video-skip-test rounded-full border border-line px-4 py-2 text-sm font-semibold text-muted transition hover:border-navy-800 hover:text-navy-900 disabled:opacity-50"
            >
              {labels.skipTest}
            </button>
          ) : (
            <span className="text-xs text-muted">{!result && labels.answerToContinue}</span>
          )}
          {result && nextInGroup ? (
            <button
              onClick={() => openQuestion(nextInGroup)}
              className="video-next-question rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900"
            >
              {labels.nextQuestion} <span aria-hidden className="inline-block rtl:rotate-180">▸</span>
            </button>
          ) : result ? (
            <button onClick={resume} className="rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900">
              {labels.continue} <span aria-hidden className="inline-block rtl:rotate-180">▸</span>
            </button>
          ) : (
            <button
              onClick={check}
              disabled={!canCheck || sending}
              className="rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-crimson-700 disabled:opacity-50"
            >
              {sending ? labels.sending : labels.check}
            </button>
          )}
        </div>
      </section>
    </div>
  );

  return (
    <div className="relative">
      <ProtectedFrame
        watermark={watermark}
        labels={labels}
        onFullChange={setFull}
        catchPlayerFullscreen
        overlay={active && full && panel}
      >
        {lib && (
          <iframe
            ref={iframeRef}
            src={frameSrc}
            title={title}
            className="absolute inset-0 h-full w-full border-0"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
        {lib && !active && <VideoControls tapZones={started} onSkip={skip} onTogglePlay={togglePlay} rate={rate} onRate={changeRate} labels={labels} />}
        {/* Blocks the player on phones, where the question shows under the video. */}
        {active && !full && <div className="absolute inset-0 z-30 bg-navy-950/70 backdrop-blur-[2px] md:hidden" aria-hidden />}
      </ProtectedFrame>

      {active && !full && panel}

      {sorted.length > 0 && (
        <div className="mt-3">
          <div className="relative h-1.5 rounded-full bg-line" aria-hidden>
            {duration > 0 &&
              sorted.map((q) => (
                <span
                  key={q.id}
                  className={`absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-paper rtl:translate-x-1/2 ${
                    answered.includes(q.id) ? "bg-teal-600" : "bg-crimson-600"
                  }`}
                  style={{ insetInlineStart: `${Math.min(100, (q.at / duration) * 100)}%` }}
                />
              ))}
          </div>
          <p className="mt-2 text-xs text-muted">
            <span className="video-checkpoints font-semibold text-navy-900">
              {answered.filter((id) => sorted.some((q) => q.id === id)).length}/{sorted.length}
            </span>{" "}
            {labels.questionsInVideo}
          </p>
        </div>
      )}
    </div>
  );
}
