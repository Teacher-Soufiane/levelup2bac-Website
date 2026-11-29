"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile } from "@/lib/auth";
import { SUBJECT_COLORS, type SubjectColor } from "@/lib/courses";
import { createClient } from "@/lib/supabase/server";
import { parseVideoId } from "@/lib/video/bunny";

/**
 * Admin-only server actions. Every action re-checks the admin role here, and the
 * database's row level security checks it again, so a student calling these
 * directly gets nothing.
 */

export type AdminFormState = { error?: string; saved?: boolean };

const ORDERED_TABLES = { subjects: "subject_id", units: "subject_id", lessons: "unit_id", lesson_materials: "lesson_id" } as const;
type OrderedTable = keyof typeof ORDERED_TABLES;
const PARENT_COLUMN: Record<OrderedTable, string | null> = {
  subjects: null,
  units: "subject_id",
  lessons: "unit_id",
  lesson_materials: "lesson_id",
};
const PUBLISHABLE = ["subjects", "units", "lessons"] as const;
type PublishableTable = (typeof PUBLISHABLE)[number];

function str(formData: FormData, name: string, max = 50000) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function localeOf(formData: FormData): Locale {
  const v = formData.get("locale");
  return typeof v === "string" && isLocale(v) ? v : defaultLocale;
}

async function adminContext(formData: FormData) {
  const locale = localeOf(formData);
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") redirect(`/${locale}/login`);
  const supabase = await createClient();
  return { locale, supabase, t: getDictionary(locale).adminCourses };
}

function refresh() {
  revalidatePath("/", "layout");
}

async function nextPosition(
  supabase: Awaited<ReturnType<typeof createClient>>,
  table: OrderedTable,
  parentId: string | null,
) {
  let query = supabase.from(table).select("position").order("position", { ascending: false }).limit(1);
  const parentColumn = PARENT_COLUMN[table];
  if (parentColumn && parentId) query = query.eq(parentColumn, parentId);
  const { data } = await query;
  return ((data?.[0]?.position as number | undefined) ?? -1) + 1;
}

/** Remove storage files for the given materials (used before deleting their parents). */
async function removeStoredFiles(supabase: Awaited<ReturnType<typeof createClient>>, paths: string[]) {
  if (paths.length) await supabase.storage.from("materials").remove(paths);
}

// ---------------------------------------------------------------------------
// Subjects
// ---------------------------------------------------------------------------

export async function createSubject(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const color = str(formData, "color") as SubjectColor;

  const { data, error } = await supabase
    .from("subjects")
    .insert({
      title,
      description: str(formData, "description", 2000),
      color: SUBJECT_COLORS.includes(color) ? color : "navy",
      position: await nextPosition(supabase, "subjects", null),
    })
    .select("id")
    .single();
  if (error || !data) return { error: t.error };
  refresh();
  redirect(`/${locale}/admin/courses/${data.id}`);
}

export async function updateSubject(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const id = str(formData, "id");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const color = str(formData, "color") as SubjectColor;
  const { error } = await supabase
    .from("subjects")
    .update({
      title,
      description: str(formData, "description", 2000),
      color: SUBJECT_COLORS.includes(color) ? color : "navy",
    })
    .eq("id", id);
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function deleteSubject(formData: FormData) {
  const { locale, supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: materials } = await supabase
    .from("lesson_materials")
    .select("storage_path, lessons!inner(units!inner(subject_id))")
    .eq("lessons.units.subject_id", id);
  await removeStoredFiles(supabase, (materials ?? []).map((m) => m.storage_path));
  await supabase.from("subjects").delete().eq("id", id);
  refresh();
  redirect(`/${locale}/admin/courses`);
}

// ---------------------------------------------------------------------------
// Units
// ---------------------------------------------------------------------------

export async function createUnit(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const subjectId = str(formData, "subject_id");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const { error } = await supabase.from("units").insert({
    subject_id: subjectId,
    title,
    position: await nextPosition(supabase, "units", subjectId),
  });
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function renameUnit(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const { error } = await supabase.from("units").update({ title }).eq("id", str(formData, "id"));
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function deleteUnit(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: materials } = await supabase
    .from("lesson_materials")
    .select("storage_path, lessons!inner(unit_id)")
    .eq("lessons.unit_id", id);
  await removeStoredFiles(supabase, (materials ?? []).map((m) => m.storage_path));
  await supabase.from("units").delete().eq("id", id);
  refresh();
}

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

export async function createLesson(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const unitId = str(formData, "unit_id");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const { data, error } = await supabase
    .from("lessons")
    .insert({ unit_id: unitId, title, position: await nextPosition(supabase, "lessons", unitId) })
    .select("id")
    .single();
  if (error || !data) return { error: t.error };
  refresh();
  redirect(`/${locale}/admin/lessons/${data.id}`);
}

export async function updateLesson(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };

  const videoInput = str(formData, "video", 500);
  const videoId = videoInput ? parseVideoId(videoInput) : null;
  if (videoInput && !videoId) return { error: t.videoInvalid };

  const { error } = await supabase
    .from("lessons")
    .update({
      title,
      summary: str(formData, "summary", 500),
      body: str(formData, "body", 50000),
      video_id: videoId,
    })
    .eq("id", str(formData, "id"));
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function deleteLesson(formData: FormData) {
  const { locale, supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: lesson } = await supabase.from("lessons").select("units(subject_id)").eq("id", id).maybeSingle();
  const { data: materials } = await supabase.from("lesson_materials").select("storage_path").eq("lesson_id", id);
  await removeStoredFiles(supabase, (materials ?? []).map((m) => m.storage_path));
  await supabase.from("lessons").delete().eq("id", id);
  refresh();
  const subjectId = (lesson?.units as unknown as { subject_id: string } | null)?.subject_id;
  redirect(subjectId ? `/${locale}/admin/courses/${subjectId}` : `/${locale}/admin/courses`);
}

// ---------------------------------------------------------------------------
// Materials (the file itself is uploaded from the browser straight to storage)
// ---------------------------------------------------------------------------

export async function addMaterial(input: {
  locale: string;
  lessonId: string;
  fileName: string;
  storagePath: string;
  sizeBytes: number;
  mimeType: string;
}): Promise<AdminFormState> {
  const fd = new FormData();
  fd.set("locale", input.locale);
  const { supabase, t } = await adminContext(fd);
  if (!input.storagePath.startsWith(`${input.lessonId}/`)) return { error: t.error };
  const { error } = await supabase.from("lesson_materials").insert({
    lesson_id: input.lessonId,
    file_name: input.fileName.slice(0, 200),
    storage_path: input.storagePath,
    size_bytes: Math.max(0, Math.floor(input.sizeBytes)),
    mime_type: input.mimeType.slice(0, 120) || "application/octet-stream",
    position: await nextPosition(supabase, "lesson_materials", input.lessonId),
  });
  if (error) {
    await removeStoredFiles(supabase, [input.storagePath]);
    return { error: t.error };
  }
  refresh();
  return { saved: true };
}

export async function deleteMaterial(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const { data } = await supabase.from("lesson_materials").select("storage_path").eq("id", id).maybeSingle();
  if (data) await removeStoredFiles(supabase, [data.storage_path]);
  await supabase.from("lesson_materials").delete().eq("id", id);
  refresh();
}

// ---------------------------------------------------------------------------
// Shared: publish switch and ordering
// ---------------------------------------------------------------------------

export async function setPublished(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const table = str(formData, "table") as PublishableTable;
  if (!PUBLISHABLE.includes(table)) return;
  await supabase
    .from(table)
    .update({ is_published: str(formData, "value") === "true" })
    .eq("id", str(formData, "id"));
  refresh();
}

/** Swap an item with its neighbour above or below, among siblings with the same parent. */
export async function move(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const table = str(formData, "table") as OrderedTable;
  if (!(table in ORDERED_TABLES)) return;
  const id = str(formData, "id");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const parentColumn = PARENT_COLUMN[table];

  let parentId: string | null = null;
  if (parentColumn) {
    const { data } = await supabase.from(table).select(parentColumn).eq("id", id).maybeSingle();
    parentId = (data as Record<string, string> | null)?.[parentColumn] ?? null;
    if (!parentId) return;
  }

  let query = supabase.from(table).select("id, position").order("position").order("created_at");
  if (parentColumn && parentId) query = query.eq(parentColumn, parentId);
  const { data: siblings } = await query;
  const list = (siblings ?? []) as { id: string; position: number }[];
  const index = list.findIndex((s) => s.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return;

  [list[index], list[target]] = [list[target], list[index]];
  // Rewrite positions 0..n-1 so gaps or ties from older data are cleaned up too.
  await Promise.all(
    list.map((item, position) =>
      item.position === position ? null : supabase.from(table).update({ position }).eq("id", item.id),
    ),
  );
  refresh();
}

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------

export async function setAccountActive(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.rpc("set_account_active", {
    account_id: str(formData, "id"),
    active: str(formData, "value") === "true",
  });
  refresh();
}
