/**
 * Talk Town voices: the browser's own speech (Web Speech API), no server and no
 * cost. A line can instead have a recorded sound (the question's media.audio,
 * uploaded in Game Admin): then that recording plays.
 * Nothing here ever speaks an answer before the student has answered: the game
 * only calls it with the character's line, and with the student's reply afterwards.
 */

export type Gender = "female" | "male";

const PREF_VOICE = "gz-voice";
// Common English voice names (Windows, macOS, Android, Chrome). "female" is tested
// first because "female" contains "male".
const FEMALE = /female|zira|susan|hazel|heera|samantha|karen|moira|tessa|serena|victoria|libby|sonia|aria|jenny|emma|kate|fiona|allison|ava/i;
const MALE = /\bmale|david|mark|george|daniel|alex|fred|ryan|guy|arthur|james|thomas|oliver|tom\b|aaron|rishi/i;

export function speechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

function voiceFor(gender: Gender): SpeechSynthesisVoice | null {
  const all = window.speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang));
  if (!all.length) return null;
  const byGender = all.filter((v) => (gender === "female" ? FEMALE.test(v.name) : !FEMALE.test(v.name) && MALE.test(v.name)));
  const pool = byGender.length ? byGender : all;
  // British or American English first, then any English voice.
  return pool.find((v) => /en[-_]GB/i.test(v.lang)) ?? pool.find((v) => /en[-_]US/i.test(v.lang)) ?? pool[0];
}

let current: HTMLAudioElement | null = null;

/** Stops any line being spoken or played. */
export function stopSpeaking() {
  if (current) {
    current.pause();
    current = null;
  }
  if (speechSupported()) window.speechSynthesis.cancel();
}

/** Says a line. Plays the recording when there is one, otherwise the browser speaks it. */
export function say(text: string, { gender, rate, audioUrl }: { gender: Gender; rate: number; audioUrl?: string | null }) {
  stopSpeaking();
  if (audioUrl) {
    const a = new Audio(audioUrl);
    current = a;
    a.play().catch(() => {
      /* blocked or missing: the text stays on screen */
    });
    return;
  }
  if (!speechSupported() || !text.trim()) return;
  const u = new SpeechSynthesisUtterance(text);
  const v = voiceFor(gender);
  if (v) u.voice = v;
  u.lang = v?.lang ?? "en-GB";
  u.rate = rate;
  // Two people: a slightly different pitch helps when only one voice is installed.
  u.pitch = gender === "female" ? 1.1 : 0.9;
  window.speechSynthesis.speak(u);
}

/** Voices load late in some browsers: ask for them early. */
export function warmUpVoices() {
  if (speechSupported()) window.speechSynthesis.getVoices();
}

export function readVoicePref(): boolean {
  try {
    return localStorage.getItem(PREF_VOICE) !== "0";
  } catch {
    return true;
  }
}

export function saveVoicePref(on: boolean) {
  try {
    localStorage.setItem(PREF_VOICE, on ? "1" : "0");
  } catch {
    /* private mode */
  }
}
