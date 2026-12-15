import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth";
import { getMyEnrollments } from "@/lib/enrollment";

/** National exams up to this year are free for everyone; later years need a paid course. */
export const EXAMS_FREE_UNTIL = 2020;

/** Exam ids served by the /exam-data route (paid years): track-year-n|r. */
export const PAID_EXAM_ID = /^(sci|hum|lettres)-(2021|2022|2023|2024|2025|2026)-[nr]$/;

/**
 * Who may open the paid exams: admins, and students with an active enrollment
 * in a course that has a price (an approved payment or a manual enrollment).
 * Also returns the paid course, for the "enroll in the course" button.
 */
export async function examAccess() {
  const supabase = await createClient();
  const [profile, { data: options }] = await Promise.all([
    getCurrentProfile(),
    supabase.from("pricing_options").select("subject_id").eq("is_active", true).order("position"),
  ]);
  const paidCourses = [...new Set((options ?? []).map((o) => o.subject_id as string))];
  let paid = profile?.role === "admin";
  if (profile && !paid && paidCourses.length) {
    const mine = await getMyEnrollments(profile.id);
    paid = paidCourses.some((id) => mine.has(id));
  }
  return { paid, signedIn: Boolean(profile), courseId: paidCourses[0] ?? null };
}
