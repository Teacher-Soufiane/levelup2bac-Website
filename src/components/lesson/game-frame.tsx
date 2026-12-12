"use client";

import { useEffect, useRef } from "react";
import { awardFunctionsXp, awardGrammarXp, awardQuizXp, awardReadingXp, awardWritingXp, getGameState } from "@/app/[locale]/lessons/actions";

/**
 * Iframe for embedded activities. Quizzes that carry the game layer
 * (public/gamify/vocab.js on the Vocabulary quizzes, public/gamify/functions.js on the
 * Functions quizzes, public/gamify/grammar.js on the Grammar quizzes, public/gamify/reading.js on the
 * Reading quizzes, public/gamify/writing.js on the Writing quizzes) say hello with
 * postMessage; this answers with the student's real XP and streak, and sends
 * the finish to the database, which decides the XP. Other embeds never talk to
 * it, so they are unchanged.
 */
export function GameFrame({ lessonId, src, title, className }: { lessonId: string; src: string; title: string; className: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    let origin = "*";
    try {
      origin = new URL(src, window.location.href).origin;
    } catch {
      /* keep * */
    }
    const reply = (msg: Record<string, unknown>) => ref.current?.contentWindow?.postMessage(msg, origin);
    const onMessage = async (e: MessageEvent) => {
      if (!ref.current || e.source !== ref.current.contentWindow) return;
      const d = e.data as {
        type?: string;
        game?: string;
        id?: number;
        correct?: number;
        total?: number;
        bestCombo?: number;
        comboXp?: number;
        score?: number;
        heartsKept?: number;
        missions?: number;
        boss?: boolean;
        hattricks?: number;
        wins?: number;
        halves?: number;
        instincts?: number;
        trends?: number;
        virals?: number;
        posts?: number;
      } | null;
      if (!d || typeof d !== "object") return;
      if (d.type === "lu-game-hello") {
        const state = await getGameState(lessonId);
        if (state) reply({ type: "lu-game-init", state });
      } else if (d.type === "lu-game-finish") {
        const result =
          d.game === "functions"
            ? await awardFunctionsXp(lessonId, {
                correct: Number(d.correct),
                total: Number(d.total),
                heartsKept: Number(d.heartsKept),
                missions: Number(d.missions),
                boss: d.boss === true,
                score: Number(d.score),
              })
            : d.game === "grammar"
            ? await awardGrammarXp(lessonId, {
                correct: Number(d.correct),
                total: Number(d.total),
                hattricks: Number(d.hattricks),
                wins: Number(d.wins),
                score: Number(d.score),
              })
            : d.game === "reading"
            ? await awardReadingXp(lessonId, {
                correct: Number(d.correct),
                total: Number(d.total),
                halves: Number(d.halves),
                instincts: Number(d.instincts),
                score: Number(d.score),
              })
            : d.game === "writing"
            ? await awardWritingXp(lessonId, {
                correct: Number(d.correct),
                total: Number(d.total),
                halves: Number(d.halves),
                trends: Number(d.trends),
                virals: Number(d.virals),
                posts: Number(d.posts),
                score: Number(d.score),
              })
            : await awardQuizXp(lessonId, {
                correct: Number(d.correct),
                total: Number(d.total),
                bestCombo: Number(d.bestCombo),
                comboXp: Number(d.comboXp),
                score: Number(d.score),
              });
        reply({ type: "lu-game-result", id: d.id, result });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [lessonId, src]);

  return (
    <iframe
      ref={ref}
      src={src}
      title={title}
      className={className}
      sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
      allow="fullscreen; autoplay"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
