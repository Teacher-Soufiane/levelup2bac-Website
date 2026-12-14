/**
 * Talk Town: texts and settings of the look. The functions, the conversations,
 * the grading and the XP are the Game Zone's own (gz_* database functions).
 */
import type { Difficulty } from "./types";

export const TALK_TOWN_ID = "talk-town";

/** How the character speaks at each level: speech rate and typing speed (characters per second). */
export const TALK_LEVELS: Record<Difficulty, { label: string; blurb: string; icon: string; hintAr: string; rate: number; cps: number }> = {
  easy: { label: "Easy", blurb: "Slow speech and everyday expressions.", icon: "🟢", hintAr: "سهل: كلام بطيء وتعابير يومية", rate: 0.85, cps: 24 },
  medium: { label: "Medium", blurb: "Normal speed, the expressions of the exam.", icon: "🟠", hintAr: "متوسط: سرعة عادية وتعابير الامتحان", rate: 0.95, cps: 32 },
  hard: { label: "Hard", blurb: "Natural speed, formal and longer replies.", icon: "🔴", hintAr: "صعب: سرعة طبيعية وردود رسمية وأطول", rate: 1.05, cps: 42 },
};

/** Arabic help for each function (shown under the English title). */
export const TOPIC_AR: Record<string, string> = {
  clarification: "التعبير عن عدم الفهم وطلب التوضيح",
  opinion: "طلب الرأي وإبداؤه، الموافقة والاعتراض",
  advice: "طلب النصيحة وتقديمها",
  complaining: "تقديم الشكوى والرد عليها",
  requests: "تقديم الطلبات والرد عليها",
  apologising: "الاعتذار والرد على الاعتذار",
  news: "الرد على الأخبار السارة والسيئة",
  suggestions: "تقديم الاقتراحات والرد عليها",
  regrets: "التعبير عن الندم والتمني",
  certainty: "التعبير عن اليقين والاحتمال",
  permission: "طلب الإذن ومنحه",
  defining: "التعريف",
  offering: "تقديم العروض والرد عليها",
};
