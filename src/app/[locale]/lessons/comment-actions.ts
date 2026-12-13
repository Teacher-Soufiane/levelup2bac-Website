"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getLessonComments, type LessonComment } from "@/lib/comments/data";

/**
 * Questions/comments under a lesson. The database functions check who is
 * asking (can open the lesson, author or teacher), so these only pass values on.
 * Each returns the lesson's fresh list so the page updates at once.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type CommentResult = { comments: LessonComment[] } | { error: "failed" | "tooMany" };

async function fresh(lessonId: string): Promise<CommentResult> {
  const comments = await getLessonComments(lessonId);
  return comments ? { comments } : { error: "failed" };
}

export async function postComment(lessonId: string, body: string, replyTo: string | null): Promise<CommentResult> {
  const text = typeof body === "string" ? body.trim().slice(0, 2000) : "";
  if (!UUID_RE.test(lessonId) || !text || (replyTo && !UUID_RE.test(replyTo))) return { error: "failed" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("post_lesson_comment", { target_lesson: lessonId, message: text, reply_to: replyTo });
  if (error) return { error: error.code === "54000" ? "tooMany" : "failed" };
  revalidatePath("/[locale]/admin/comments", "page");
  return fresh(lessonId);
}

export async function deleteComment(lessonId: string, commentId: string): Promise<CommentResult> {
  if (!UUID_RE.test(lessonId) || !UUID_RE.test(commentId)) return { error: "failed" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_lesson_comment", { target: commentId });
  if (error) return { error: "failed" };
  return fresh(lessonId);
}

export async function hideComment(lessonId: string, commentId: string, hidden: boolean): Promise<CommentResult> {
  if (!UUID_RE.test(lessonId) || !UUID_RE.test(commentId)) return { error: "failed" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_lesson_comment_hidden", { target: commentId, hidden: Boolean(hidden) });
  if (error) return { error: "failed" };
  return fresh(lessonId);
}
