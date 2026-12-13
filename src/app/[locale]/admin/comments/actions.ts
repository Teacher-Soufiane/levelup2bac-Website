"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/** Admin > Comments: reply, hide/show and delete. The database re-checks the admin role. */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function str(formData: FormData, name: string, max = 2000) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

async function admin() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") return null;
  return createClient();
}

export async function adminReplyComment(formData: FormData) {
  const supabase = await admin();
  const lesson = str(formData, "lesson_id", 60);
  const parent = str(formData, "comment_id", 60);
  const body = str(formData, "body");
  if (!supabase || !UUID_RE.test(lesson) || !UUID_RE.test(parent) || !body) return;
  await supabase.rpc("post_lesson_comment", { target_lesson: lesson, message: body, reply_to: parent });
  revalidatePath("/[locale]/admin", "layout");
}

export async function adminHideComment(formData: FormData) {
  const supabase = await admin();
  const id = str(formData, "comment_id", 60);
  if (!supabase || !UUID_RE.test(id)) return;
  await supabase.rpc("set_lesson_comment_hidden", { target: id, hidden: str(formData, "hidden", 5) === "1" });
  revalidatePath("/[locale]/admin", "layout");
}

export async function adminDeleteComment(formData: FormData) {
  const supabase = await admin();
  const id = str(formData, "comment_id", 60);
  if (!supabase || !UUID_RE.test(id)) return;
  await supabase.rpc("delete_lesson_comment", { target: id });
  revalidatePath("/[locale]/admin", "layout");
}
