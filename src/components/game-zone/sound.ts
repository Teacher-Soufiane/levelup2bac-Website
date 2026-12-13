"use client";

/**
 * Game Zone sounds, made in the browser with the Web Audio API (no files to
 * download). Effects and music each have their own on/off switch, remembered
 * on the device. Nothing plays until the player has tapped something, as
 * browsers require.
 */

export type Sfx = "click" | "correct" | "wrong" | "combo" | "key" | "victory" | "tick";

const PREF_SFX = "lu-gz-sfx";
const PREF_MUSIC = "lu-gz-music";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let musicTimer: ReturnType<typeof setInterval> | null = null;

function audio() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, duration: number, type: OscillatorType = "triangle", volume = 0.25) {
  const a = audio();
  if (!a || !master) return;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t = a.currentTime + start;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

const SFX: Record<Sfx, () => void> = {
  click: () => tone(660, 0, 0.06, "square", 0.06),
  tick: () => tone(1200, 0, 0.04, "square", 0.04),
  correct: () => {
    tone(784, 0, 0.12);
    tone(1175, 0.09, 0.22);
  },
  wrong: () => {
    tone(196, 0, 0.18, "sawtooth", 0.12);
    tone(147, 0.12, 0.25, "sawtooth", 0.1);
  },
  combo: () => [988, 1319, 1568].forEach((f, i) => tone(f, i * 0.07, 0.16, "square", 0.08)),
  key: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.3, "triangle", 0.2)),
  victory: () =>
    [
      [523, 0],
      [659, 0.15],
      [784, 0.3],
      [1047, 0.45],
      [784, 0.65],
      [1047, 0.8],
    ].forEach(([f, t]) => tone(f, t, 0.35, "triangle", 0.22)),
};

export function readPref(kind: "sfx" | "music"): boolean {
  try {
    const v = localStorage.getItem(kind === "sfx" ? PREF_SFX : PREF_MUSIC);
    return kind === "sfx" ? v !== "0" : v === "1"; // effects on, music off by default
  } catch {
    return kind === "sfx";
  }
}

export function savePref(kind: "sfx" | "music", on: boolean) {
  try {
    localStorage.setItem(kind === "sfx" ? PREF_SFX : PREF_MUSIC, on ? "1" : "0");
  } catch {
    /* private mode */
  }
}

export function play(name: Sfx, enabled: boolean) {
  if (enabled) SFX[name]();
}

// A gentle island loop: pentatonic notes over a soft bass, quiet under the effects.
const MELODY = [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 440, 523, 440, 392, 330];
const BASS = [131, 131, 165, 147];

export function startMusic() {
  if (musicTimer || !audio()) return;
  let step = 0;
  musicTimer = setInterval(() => {
    if (step % 2 === 0) tone(MELODY[(step / 2) % MELODY.length], 0, 0.5, "sine", 0.05);
    if (step % 8 === 0) tone(BASS[(step / 8) % BASS.length], 0, 1.6, "triangle", 0.05);
    step++;
  }, 260);
}

export function stopMusic() {
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = null;
}
