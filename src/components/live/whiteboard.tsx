"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/**
 * The classroom whiteboard. The teacher draws; every student in the live sees
 * it at once (Supabase Realtime, private channel "classroom:<live id>") and a
 * student who comes in late gets what is already on it (table live_boards).
 *
 * A stroke is sent in small pieces while the pen moves (every ~300 ms), so the
 * students see the writing appear without flooding the free Realtime quota.
 */

type Stroke = { g: string; c: string; w: number; e?: 1; p: number[] };
type Board = { open: boolean; strokes: Stroke[] };

// Board coordinates: 1600 × 900 (16:9), whatever the screen size.
const BW = 1600;
const BH = 900;
const COLORS = ["#112c73", "#d62839", "#111111", "#0f8a5f", "#e8a400"];
const WIDTHS = [3, 6, 12];
const FLUSH_MS = 300;

export type BoardStrings = { pen: string; eraser: string; undo: string; clear: string; clearConfirm: string; show: string; hide: string; waiting: string };

export function useBoard(liveId: string, teacher: boolean) {
  const [board, setBoard] = useState<Board>({ open: false, strokes: [] });
  const chan = useRef<RealtimeChannel | null>(null);
  const supabase = useRef(createClient());
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef(board);
  useEffect(() => {
    latest.current = board;
  }, [board]);

  useEffect(() => {
    const sb = supabase.current;
    let gone = false;
    let ch: RealtimeChannel | null = null;
    (async () => {
      await sb.realtime.setAuth();
      if (gone) return;
      ch = sb.channel(`classroom:${liveId}`, { config: { private: true, broadcast: { self: false } } });
      ch.on("broadcast", { event: "stroke" }, ({ payload }) => setBoard((b) => ({ ...b, strokes: [...b.strokes, payload as Stroke] })))
        .on("broadcast", { event: "undo" }, ({ payload }) => setBoard((b) => ({ ...b, strokes: b.strokes.filter((s) => s.g !== (payload as { g: string }).g) })))
        .on("broadcast", { event: "clear" }, () => setBoard((b) => ({ ...b, strokes: [] })))
        .on("broadcast", { event: "open" }, ({ payload }) => setBoard((b) => ({ ...b, open: Boolean((payload as { open: boolean }).open) })))
        .subscribe();
      chan.current = ch;
      // What is already on the board (subscribe first, so nothing drawn meanwhile is missed).
      const { data } = await sb.from("live_boards").select("board").eq("live_id", liveId).maybeSingle();
      const saved = data?.board as Partial<Board> | undefined;
      if (!gone && saved && Array.isArray(saved.strokes)) {
        setBoard((b) => {
          const seen = new Set(b.strokes.map((s) => `${s.g}:${s.p[0]}:${s.p[1]}`));
          const old = (saved.strokes as Stroke[]).filter((s) => !seen.has(`${s.g}:${s.p[0]}:${s.p[1]}`));
          return { open: teacher ? Boolean(saved.open) : b.open || Boolean(saved.open), strokes: [...old, ...b.strokes] };
        });
      }
    })();
    return () => {
      gone = true;
      if (ch) sb.removeChannel(ch);
      chan.current = null;
    };
  }, [liveId, teacher]);

  // Teacher: keep a copy in the database a moment after each change.
  const save = useCallback(() => {
    if (!teacher) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      supabase.current.from("live_boards").upsert({ live_id: liveId, board: latest.current, updated_at: new Date().toISOString() }).then(() => {});
    }, 1500);
  }, [liveId, teacher]);

  const send = useCallback((event: string, payload: object) => {
    chan.current?.send({ type: "broadcast", event, payload });
  }, []);

  const actions = {
    addStroke(s: Stroke) {
      setBoard((b) => ({ ...b, strokes: [...b.strokes, s] }));
      send("stroke", s);
      save();
    },
    undo() {
      const last = latest.current.strokes.at(-1);
      if (!last) return;
      setBoard((b) => ({ ...b, strokes: b.strokes.filter((s) => s.g !== last.g) }));
      send("undo", { g: last.g });
      save();
    },
    clear() {
      setBoard((b) => ({ ...b, strokes: [] }));
      send("clear", {});
      save();
    },
    setOpen(open: boolean) {
      setBoard((b) => ({ ...b, open }));
      send("open", { open });
      save();
    },
  };
  return { board, actions };
}

function drawStroke(ctx: CanvasRenderingContext2D, s: Stroke, scale: number) {
  if (s.p.length < 2) return;
  ctx.globalCompositeOperation = s.e ? "destination-out" : "source-over";
  ctx.strokeStyle = s.c;
  ctx.fillStyle = s.c;
  ctx.lineWidth = s.w * scale;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (s.p.length === 2) {
    ctx.beginPath();
    ctx.arc(s.p[0] * scale, s.p[1] * scale, (s.w * scale) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(s.p[0] * scale, s.p[1] * scale);
  for (let i = 2; i < s.p.length; i += 2) ctx.lineTo(s.p[i] * scale, s.p[i + 1] * scale);
  ctx.stroke();
}

export function Whiteboard({
  board,
  actions,
  teacher,
  strings,
}: {
  board: Board;
  actions: ReturnType<typeof useBoard>["actions"];
  teacher: boolean;
  strings: BoardStrings;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, dpr: 1 });
  const [color, setColor] = useState(COLORS[0]);
  const [width, setWidth] = useState(WIDTHS[1]);
  const [eraser, setEraser] = useState(false);
  // The stroke being drawn: all its points (local view) and the ones not sent yet.
  const live = useRef<{ g: string; all: number[]; pending: number[]; timer: ReturnType<typeof setInterval> | null } | null>(null);
  const [, force] = useState(0);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, dpr: Math.min(2, window.devicePixelRatio || 1) }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const redraw = useCallback(() => {
    const c = canvas.current;
    if (!c || !size.w) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const scale = (size.w * size.dpr) / BW;
    ctx.clearRect(0, 0, c.width, c.height);
    for (const s of board.strokes) drawStroke(ctx, s, scale);
    const l = live.current;
    if (l) drawStroke(ctx, { g: l.g, c: color, w: eraser ? width * 4 : width, e: eraser ? 1 : undefined, p: l.all }, scale);
    ctx.globalCompositeOperation = "source-over";
  }, [board.strokes, size, color, width, eraser]);

  useEffect(redraw, [redraw]);

  const point = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * BW), Math.round(((e.clientY - r.top) / r.height) * BH)];
  };

  const flush = (final: boolean) => {
    const l = live.current;
    if (!l || l.pending.length < 2) return;
    actions.addStroke({ g: l.g, c: color, w: eraser ? width * 4 : width, ...(eraser ? { e: 1 as const } : {}), p: l.pending });
    // The next piece starts where this one ended, so the line has no gaps.
    l.pending = final ? [] : l.pending.slice(-2);
  };

  const down = (e: React.PointerEvent) => {
    if (!teacher) return;
    e.preventDefault();
    (e.target as Element).setPointerCapture(e.pointerId);
    const p = point(e);
    live.current = { g: Math.random().toString(36).slice(2, 10), all: [...p], pending: [...p], timer: setInterval(() => flush(false), FLUSH_MS) };
    force((n) => n + 1);
  };
  const move = (e: React.PointerEvent) => {
    const l = live.current;
    if (!l) return;
    const [x, y] = point(e);
    const lx = l.all[l.all.length - 2];
    const ly = l.all[l.all.length - 1];
    if (Math.abs(x - lx) + Math.abs(y - ly) < 3) return;
    l.all.push(x, y);
    l.pending.push(x, y);
    redraw();
  };
  const up = () => {
    const l = live.current;
    if (!l) return;
    if (l.timer) clearInterval(l.timer);
    if (l.all.length === 2) l.pending = [...l.all];
    flush(true);
    live.current = null;
  };

  const btn = "rounded-full px-3 py-1.5 text-sm font-semibold transition";
  return (
    <div className="classroom-board flex h-full min-h-0 flex-col gap-2">
      {teacher && (
        <div className="flex flex-wrap items-center gap-2" dir="ltr">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={c}
              onClick={() => {
                setColor(c);
                setEraser(false);
              }}
              className={`h-7 w-7 rounded-full border-2 ${!eraser && color === c ? "border-white ring-2 ring-gold-400" : "border-white/40"}`}
              style={{ background: c }}
            />
          ))}
          <span className="mx-1 h-6 w-px bg-white/20" />
          {WIDTHS.map((w) => (
            <button key={w} type="button" aria-label={`${w}px`} onClick={() => setWidth(w)} className={`flex h-7 w-7 items-center justify-center rounded-full ${width === w ? "bg-white/25" : "bg-white/5"}`}>
              <span className="rounded-full bg-white" style={{ width: w + 2, height: w + 2 }} />
            </button>
          ))}
          <span className="mx-1 h-6 w-px bg-white/20" />
          <button type="button" onClick={() => setEraser((v) => !v)} className={`${btn} ${eraser ? "bg-gold-400 text-navy-900" : "bg-white/10 hover:bg-white/20"}`}>
            🧽 {strings.eraser}
          </button>
          <button type="button" onClick={actions.undo} className={`${btn} bg-white/10 hover:bg-white/20`}>
            ↶ {strings.undo}
          </button>
          <button type="button" onClick={() => window.confirm(strings.clearConfirm) && actions.clear()} className={`${btn} bg-white/10 hover:bg-white/20`}>
            🗑 {strings.clear}
          </button>
          <button
            type="button"
            onClick={() => actions.setOpen(!board.open)}
            className={`${btn} ms-auto ${board.open ? "bg-white/10 hover:bg-white/20" : "bg-crimson-600 hover:bg-crimson-700"}`}
          >
            {board.open ? `🙈 ${strings.hide}` : `👀 ${strings.show}`}
          </button>
        </div>
      )}
      <div className="flex min-h-0 flex-1 items-start justify-center">
        <div ref={wrap} className="relative aspect-video w-full max-h-full overflow-hidden rounded-2xl bg-white shadow-lg" style={{ maxWidth: "calc((100dvh - 9rem) * 16 / 9)" }}>
          {/* Notebook squares, under the drawing (the eraser only removes ink). */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              backgroundImage: "linear-gradient(#e6ebf5 1px, transparent 1px), linear-gradient(90deg, #e6ebf5 1px, transparent 1px)",
              backgroundSize: "2.5% 4.444%",
            }}
          />
          <canvas
            ref={canvas}
            width={Math.round(size.w * size.dpr) || 1}
            height={Math.round(((size.w * BH) / BW) * size.dpr) || 1}
            className={`absolute inset-0 h-full w-full ${teacher ? (eraser ? "cursor-cell" : "cursor-crosshair") : ""}`}
            style={{ touchAction: teacher ? "none" : "auto" }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
          />
          {!teacher && board.strokes.length === 0 && (
            <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-lg text-navy-900/40">{strings.waiting}</p>
          )}
        </div>
      </div>
    </div>
  );
}
