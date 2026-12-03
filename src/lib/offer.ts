import "server-only";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { createClient } from "./supabase/server";
import type { getSubjectTree } from "./courses";
import type { PricingOption } from "./pricing";

type Subject = NonNullable<Awaited<ReturnType<typeof getSubjectTree>>>;

/**
 * A coupon code the teacher wrote in the offer text ("use coupon BAC2027"),
 * kept only if it really works for this course.
 */
export async function offerCoupon(subjectId: string, option: Pick<PricingOption, "title" | "description">) {
  const candidates = [...new Set(`${option.title} ${option.description ?? ""}`.match(/\b[A-Z][A-Z0-9]{3,19}\b/g) ?? [])].slice(0, 3);
  if (!candidates.length) return null;
  const supabase = await createClient();
  for (const code of candidates) {
    const { data, error } = await supabase.rpc("check_coupon", { target_subject: subjectId, coupon: code });
    if (!error && typeof data === "number" && data > 0) return { code, percent: data };
  }
  return null;
}

/** "2 units", "15 activities", "5 videos"… counted from the published course. */
export function includedItems(subject: Subject, option: Pick<PricingOption, "access_days">, certificate: boolean, t: Dictionary["enroll"]) {
  const units = subject.units.filter((u) => u.is_published);
  const lessons = units.flatMap((u) => u.lessons.filter((l) => l.is_published));
  const count = (n: number, one: string, many: string) => (n > 0 ? (n === 1 ? one : many).replace("{n}", String(n)) : null);
  return [
    count(units.length, t.incUnit, t.incUnits),
    count(lessons.length, t.incLesson, t.incLessons),
    count(lessons.filter((l) => l.video_id || l.kind === "video" || l.kind === "youtube").length, t.incVideo, t.incVideos),
    count(lessons.filter((l) => l.quizCount > 0 || l.kind === "quiz" || l.kind === "exam" || l.kind === "embed").length, t.incQuiz, t.incQuizzes),
    count(lessons.filter((l) => l.topic === "listening").length, t.incListening, t.incListenings),
    certificate ? t.incCertificate : null,
    option.access_days ? t.incDays.replace("{n}", String(option.access_days)) : t.incForever,
  ].filter((x): x is string => Boolean(x));
}
