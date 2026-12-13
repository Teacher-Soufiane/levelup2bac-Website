import "server-only";
import { createClient } from "@/lib/supabase/server";

export type LessonComment = {
  id: string;
  parent_id: string | null;
  body: string;
  created_at: string;
  author_name: string | null;
  is_teacher: boolean;
  is_mine: boolean;
  is_hidden: boolean;
};

/** Comments under a lesson, or null when the feature isn't set up (setup 34 not run) or the lesson can't be opened. */
export async function getLessonComments(lessonId: string): Promise<LessonComment[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("lesson_comments_list", { target_lesson: lessonId });
  if (error) return null;
  return (data ?? []) as LessonComment[];
}

export type AdminComment = {
  id: string;
  body: string;
  created_at: string;
  is_hidden: boolean;
  user_id: string;
  author_full_name: string;
  author_email: string;
  is_teacher: boolean;
  lesson_id: string;
  lesson_title: string;
  subject_title: string;
  answered: boolean;
  replies: { id: string; body: string; created_at: string; is_hidden: boolean; author_full_name: string; is_teacher: boolean; user_id: string }[];
};

export type AdminCommentFilter = "unanswered" | "all" | "hidden";

/** Admin > Comments list; null when setup 34 hasn't been run. */
export async function getAdminComments(show: AdminCommentFilter): Promise<AdminComment[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_lesson_comments", { show, max_rows: 150 });
  if (error) return null;
  return (data ?? []) as AdminComment[];
}

/** Questions waiting for the teacher (0 when not set up). */
export async function getUnansweredCount(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("admin_unanswered_comments");
  return error ? 0 : Number(data ?? 0);
}
