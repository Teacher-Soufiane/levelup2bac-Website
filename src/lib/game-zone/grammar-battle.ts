/**
 * Grammar Battle: texts and the five opponents. The rules, questions, scoring and
 * XP are the Game Zone's own (gz_* database functions); only the look is here.
 */
import type { Difficulty } from "./types";

export const GRAMMAR_BATTLE_ID = "grammar-battle";

/** Unit 0 means "all units" (a battle mixing every unit of the game). */
export const ALL_UNITS = 0;

export function unitLabel(unit: number, titles?: Record<string, string>) {
  if (unit === ALL_UNITS) return "All units";
  const t = titles?.[String(unit)];
  return t ? `Unit ${unit} · ${t}` : `Unit ${unit}`;
}

/** The player. Single emoji only: joined emoji (ZWJ) show as two pictures on Windows 10. */
export const PLAYER_ICON = "🦸";

/** One opponent per round, in order. Names come from the database (stage titles). */
export const OPPONENTS = [
  { icon: "🐣", color: "#6fd3a8" },
  { icon: "🛡️", color: "#8fb2ff" },
  { icon: "🏅", color: "#ffd84d" },
  { icon: "🪓", color: "#ff9f6b" },
  { icon: "👑", color: "#ff6b8a" },
] as const;

export const BATTLE_LEVELS: Record<Difficulty, { label: string; blurb: string; icon: string; hintAr: string }> = {
  easy: { label: "Easy", blurb: "Core structures and more time to think.", icon: "🟢", hintAr: "سهل: قواعد أساسية ووقت أطول" },
  medium: { label: "Medium", blurb: "Tenses, passive and reported speech, at exam speed.", icon: "🟠", hintAr: "متوسط: الأزمنة والمبني للمجهول والكلام المنقول" },
  hard: { label: "Hard", blurb: "Conditionals, wishes and rewriting, with less time.", icon: "🔴", hintAr: "صعب: الشرط والتمني وإعادة الصياغة بوقت أقل" },
};
