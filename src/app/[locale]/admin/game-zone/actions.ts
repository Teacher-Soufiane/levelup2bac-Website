"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, formPayload, isQType, normalizeForm, STATUSES, type QStatus, type QuestionForm } from "@/lib/game-zone/admin";

/**
 * Game Admin server actions. Each one checks the admin role here first, then
 * calls a database function that checks it again (gz_require_admin) under row
 * level security, so a student calling these directly gets nothing.
 */

export type AdminResult<T = undefined> = { ok: true; data: T } | { ok: false; error: string };

const ID_RE = /^[a-z0-9-]{3,60}$/;

async function adminClient() {
  const me = await getCurrentProfile();
  if (!me || me.role !== "admin") return null;
  return createClient();
}

function refresh() {
  revalidatePath("/[locale]/admin/game-zone", "layout");
}

async function call<T>(fn: string, args: Record<string, unknown>): Promise<AdminResult<T>> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  const { data, error } = await supabase.rpc(fn, args);
  if (error) return { ok: false, error: adminMessage(error.message) };
  return { ok: true, data: data as T };
}

// --- Questions ----------------------------------------------------------------

export type BuildResult = { errors: string[]; warnings: string[]; duplicate_of: string | null };

/** Checks a question without saving it (the editor's live check). */
export async function checkQuestion(form: QuestionForm): Promise<AdminResult<BuildResult>> {
  if (!isQType(form?.qtype)) return { ok: false, error: "Choose a question type." };
  return call<BuildResult>("gz_admin_build", { p: formPayload(normalizeForm(form)) });
}

export async function saveQuestion(form: QuestionForm): Promise<AdminResult<{ id: string; created: boolean; warnings: string[] }>> {
  if (!isQType(form?.qtype)) return { ok: false, error: "Choose a question type." };
  if (form.id && !ID_RE.test(form.id)) return { ok: false, error: "The question ID may only use small letters, numbers and dashes." };
  const r = await call<{ id: string; created: boolean; warnings: string[] }>("gz_admin_save_question", { p: formPayload(normalizeForm(form)) });
  if (r.ok) refresh();
  return r;
}

export async function loadQuestion(id: string): Promise<AdminResult<QuestionForm>> {
  if (!ID_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const r = await call<QuestionForm>("gz_admin_form", { p_id: id });
  return r.ok ? { ok: true, data: normalizeForm(r.data) } : r;
}

export async function deleteQuestion(id: string): Promise<AdminResult> {
  if (!ID_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const r = await call<null>("gz_admin_delete_question", { p_id: id });
  if (!r.ok) return r;
  refresh();
  return { ok: true, data: undefined };
}

export async function duplicateQuestion(id: string): Promise<AdminResult<string>> {
  if (!ID_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const r = await call<string>("gz_admin_duplicate_question", { p_id: id });
  if (r.ok) refresh();
  return r;
}

export async function setQuestionStatus(
  ids: string[],
  status: QStatus,
): Promise<AdminResult<{ changed: number; refused: { id: string; reason: string }[] }>> {
  const clean = (Array.isArray(ids) ? ids : []).filter((i) => typeof i === "string" && ID_RE.test(i)).slice(0, 500);
  if (!clean.length) return { ok: false, error: "Select at least one question." };
  if (!STATUSES.includes(status)) return { ok: false, error: "Unknown status." };
  const r = await call<{ changed: number; refused: { id: string; reason: string }[] }>("gz_admin_set_status", { p_ids: clean, p_status: status });
  if (r.ok) refresh();
  return r;
}
