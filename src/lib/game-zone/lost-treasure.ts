/**
 * The Lost Treasure: story, stages, levels and badges as the player sees them.
 * Rules that decide points (goals, timers, XP) live in the database; the numbers
 * here are only for display and must match gz_stage_need / gz_time_limit.
 */
import type { Difficulty, GzBadgeInfo, GzStageMeta } from "./types";

export const GAME_ID = "lost-treasure";

export const STORY = {
  title: "The Lost Treasure",
  eyebrow: "LEVEL-UP GAME ZONE · Game 01",
  legend:
    "Legend says that a mysterious treasure is hidden somewhere on a forgotten island. Only the smartest adventurers can find it. Five challenges stand between you and the treasure. Are you ready?",
  legendAr: "تقول الأسطورة إن كنزاً غامضاً مخبّأ في جزيرة منسية. خمسة تحديات تفصلك عنه. هل أنت مستعد؟",
  mission: "Solve the language puzzles, collect the five golden keys, defeat the Final Guardian and unlock the treasure chest.",
} as const;

export type StageInfo = {
  n: number;
  name: string;
  type: string;
  tagline: string;
  story: string;
  howTo: string[];
  hintAr: string;
  need: number;
  icon: "hunter" | "code" | "bridge" | "temple" | "guardian";
};

export const STAGES: StageInfo[] = [
  {
    n: 1,
    name: "The Word Hunter",
    type: "Vocabulary Matching",
    tagline: "Hunt the words hidden in the jungle.",
    story: "The jungle is full of lost words. Catch each one and match it with its partner to earn the first golden key.",
    howTo: ["Tap a word on the left.", "Then tap its definition, synonym or antonym on the right.", "Each board has 4 pairs. Watch the label on each word."],
    hintAr: "اختر كلمة ثم اختر ما يناسبها: التعريف أو المرادف أو الضد.",
    need: 8,
    icon: "hunter",
  },
  {
    n: 2,
    name: "The Secret Code",
    type: "Guess the Word",
    tagline: "Crack the code carved on the cave wall.",
    story: "A locked cave door shows words with missing letters. Read each clue and type the secret word to open it.",
    howTo: ["Read the clue.", "Type the missing letters (keyboard or the letter pad).", "Press Check when the word is complete."],
    hintAr: "اقرأ التلميح واكتب الحروف الناقصة لتكوين الكلمة السرية.",
    need: 4,
    icon: "code",
  },
  {
    n: 3,
    name: "The Danger Bridge",
    type: "Context Challenge",
    tagline: "One wrong plank and you wobble.",
    story: "An old rope bridge crosses the canyon. Each right word is a solid plank. Choose carefully to reach the other side.",
    howTo: ["Read the whole sentence.", "Choose the word or expression that fits the context.", "Press Check answer."],
    hintAr: "اقرأ الجملة كاملة واختر الكلمة أو التعبير المناسب للسياق.",
    need: 4,
    icon: "bridge",
  },
  {
    n: 4,
    name: "The Ancient Temple",
    type: "Vocabulary Mastery",
    tagline: "The temple tests true word masters.",
    story: "Inside the temple, the walls ask about word families, collocations and the word that does not belong.",
    howTo: ["Word formation: choose the right form (noun, adjective…).", "Collocations: choose the word that naturally goes with another.", "Odd one out: find the word that does not belong."],
    hintAr: "اشتقاق الكلمات، المتلازمات اللفظية، والكلمة الدخيلة.",
    need: 4,
    icon: "temple",
  },
  {
    n: 5,
    name: "The Final Guardian",
    type: "Final Challenge",
    tagline: "Beat the Guardian against the clock.",
    story: "The Guardian of the treasure wakes up. Mixed, harder questions, and less time. Answer well to unlock the chest!",
    howTo: ["Mixed questions from the whole unit, one level harder.", "The clock is faster here.", "Wrong answers never cost points: keep going!"],
    hintAr: "أسئلة متنوعة وأصعب مع وقت أقل. الخطأ لا يُنقص نقاطك.",
    need: 5,
    icon: "guardian",
  },
];

export const LEVELS: Record<Difficulty, { label: string; blurb: string; seconds: number; hintAr: string }> = {
  easy: { label: "Easy", blurb: "Familiar words and simple definitions. Generous time.", seconds: 45, hintAr: "سهل: كلمات مألوفة ووقت كافٍ" },
  medium: { label: "Medium", blurb: "Synonyms, antonyms and words in context.", seconds: 35, hintAr: "متوسط: مرادفات وأضداد وسياق" },
  hard: { label: "Hard", blurb: "Advanced words, word formation and less time.", seconds: 25, hintAr: "صعب: كلمات متقدمة ووقت أقل" },
};

export const SKILL_LABELS: Record<string, string> = {
  definition: "definition",
  synonym: "synonym",
  antonym: "antonym",
  missing_letters: "missing letters",
  definition_guess: "guess the word",
  riddle: "riddle",
  context: "context",
  expression: "expression",
  word_formation: "word formation",
  collocation: "collocation",
  odd_one_out: "odd one out",
  challenge: "guardian challenge",
  multiple_choice: "multiple choice",
  true_false: "true or false",
  fill_blank: "fill in the blank",
  sentence_order: "sentence order",
};

export const BADGES: Record<string, { icon: string; name: string; text: string }> = {
  treasure_hunter: { icon: "🏆", name: "Treasure Hunter", text: "Found the Lost Treasure." },
  perfect_explorer: { icon: "💎", name: "Perfect Explorer", text: "A whole adventure without a single mistake." },
  island_legend: { icon: "👑", name: "Island Legend", text: "Found the treasure on Hard." },
};

export const UNITS = [
  "Gifts of Youth",
  "Humour",
  "Education",
  "Sustainable Development",
  "Women & Power",
  "Cultural Values",
  "Citizenship",
  "International Organisations",
  "Advances in Science & Technology",
  "Brain Drain",
];

/** Games planned for the Game Zone (shown as "coming soon"). */
export const UPCOMING_GAMES = [
  { name: "Word Match", icon: "🧩" },
  { name: "Sentence Scramble", icon: "🔀" },
  { name: "Speed Quiz", icon: "⚡" },
  { name: "Reading Detective", icon: "🔎" },
  { name: "Escape Challenge", icon: "🚪" },
  { name: "Grammar Battle", icon: "⚔️" },
  { name: "National Exam Boss Battle", icon: "🐉" },
];

const ICONS: StageInfo["icon"][] = ["hunter", "code", "bridge", "temple", "guardian"];

/** The stages as the database describes them, over the built-in texts (used for anything missing). */
export function stagesFrom(meta: GzStageMeta[] | undefined | null): StageInfo[] {
  return STAGES.map((base, i) => {
    const m = meta?.find((x) => x.stage === base.n);
    if (!m) return base;
    return {
      n: base.n,
      name: m.title || base.name,
      type: m.label || base.type,
      tagline: m.tagline ?? base.tagline,
      story: m.description ?? base.story,
      howTo: m.how_to?.length ? m.how_to : base.howTo,
      hintAr: m.hint_ar ?? base.hintAr,
      need: m.need ?? base.need,
      icon: ICONS[i],
    };
  });
}

/** Badge names and icons: the database first, then the built-in list, then the id. */
export function badgeLabel(id: string, known?: Record<string, Pick<GzBadgeInfo, "title" | "icon" | "description">>) {
  const k = known?.[id];
  if (k) return { icon: k.icon || "🏅", name: k.title, text: k.description };
  const b = BADGES[id];
  return b ?? { icon: "🏅", name: id.replace(/_/g, " "), text: "" };
}
