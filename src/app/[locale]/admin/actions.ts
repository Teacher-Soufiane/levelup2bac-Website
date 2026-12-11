"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile } from "@/lib/auth";
import { SUBJECT_COLORS, type SubjectColor } from "@/lib/courses";
import { createClient as createPlainClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { supabaseKey, supabaseUrl } from "@/lib/supabase/env";
import { siteOrigin } from "@/lib/site-url";
import { OUTLINE_VIEW_COOKIE } from "@/lib/outline-view";
import {
  createUploadTicket,
  deleteBunnyVideo,
  getBunnyVideoStatus,
  listBunnyVideos,
  renameBunnyVideo,
  parseVideoId,
  setBunnyThumbnail,
  renewUploadTicket,
  type BunnyVideoStatus,
  type UploadTicket,
} from "@/lib/video/bunny";
import {
  encodeExternalVideo,
  isActivityKind,
  isTopic,
  parseEmbedUrl,
  parseExternalVideo,
  parseYouTubeId,
  readExternalVideo,
  type ActivityKind,
} from "@/lib/activities";
import { IMAGE_BUCKET, isCourseImagePath, parseSections, type PageSection } from "@/lib/course-page";
import { COUPON_RE, CURRENCIES, PAYMENT_METHODS, normalizeCoupon, parsePrice } from "@/lib/pricing";
import { BACK_TARGETS, NAV_BAR_POSITIONS, isAccess, isNavigation, parsePlayer } from "@/lib/course-settings";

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

/** Saves the course Settings page: course card, access, player and navigation. */
export async function updateCourseSettings(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const id = str(formData, "id");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const color = str(formData, "color") as SubjectColor;
  const access = str(formData, "access");
  const navigation = str(formData, "navigation");
  const cardImage = str(formData, "card_image", 300) || null;
  if (!isAccess(access) || !isNavigation(navigation)) return { error: t.error };
  if (cardImage && !isCourseImagePath(cardImage, id)) return { error: t.error };
  const on = (name: string) => formData.get(name) === "on";
  const player = parsePlayer({
    outline: on("outline"),
    showTitle: on("showTitle"),
    showProgress: on("showProgress"),
    expandAll: on("expandAll"),
    numberUnits: on("numberUnits"),
    wrapTitles: on("wrapTitles"),
    autoNext: on("autoNext"),
    navBar: NAV_BAR_POSITIONS.find((v) => v === str(formData, "navBar")),
    back: BACK_TARGETS.find((v) => v === str(formData, "back")),
  });
  const { data: before } = await supabase.from("subjects").select("card_image").eq("id", id).maybeSingle();
  const { error } = await supabase
    .from("subjects")
    .update({
      title,
      description: str(formData, "description", 2000),
      color: SUBJECT_COLORS.includes(color) ? color : "navy",
      access,
      navigation,
      player,
      card_image: cardImage,
    })
    .eq("id", id);
  if (error) return { error: t.error };
  if (before?.card_image && before.card_image !== cardImage) await supabase.storage.from(IMAGE_BUCKET).remove([before.card_image]);
  refresh();
  return { saved: true };
}

/** With "prerequisites" navigation: marks an activity that must be completed before the ones after it. */
export async function setPrerequisite(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase
    .from("lessons")
    .update({ is_prerequisite: str(formData, "value") === "true" })
    .eq("id", str(formData, "id"));
  refresh();
}

export async function deleteSubject(formData: FormData) {
  const { locale, supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: materials } = await supabase
    .from("lesson_materials")
    .select("storage_path, lessons!inner(units!inner(subject_id))")
    .eq("lessons.units.subject_id", id);
  await removeStoredFiles(supabase, (materials ?? []).map((m) => m.storage_path));
  const { data: images } = await supabase.storage.from(IMAGE_BUCKET).list(id, { limit: 1000 });
  if (images?.length) await supabase.storage.from(IMAGE_BUCKET).remove(images.map((f) => `${id}/${f.name}`));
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

export async function renameLesson(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const { error } = await supabase.from("lessons").update({ title }).eq("id", str(formData, "id"));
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
  const { supabase, t, locale } = await adminContext(formData);
  const ta = getDictionary(locale).activities;
  const id = str(formData, "id");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const kindInput = str(formData, "kind");
  const { data: current } = await supabase.from("lessons").select("kind, video_id, media_url").eq("id", id).maybeSingle();
  const kind: ActivityKind = isActivityKind(kindInput) ? kindInput : ((current?.kind as ActivityKind) ?? "text");

  const update: Record<string, unknown> = {
    title,
    kind,
    summary: str(formData, "summary", 500),
    body: str(formData, "body", 50000),
  };
  if (formData.has("topic")) {
    const topic = str(formData, "topic");
    update.topic = isTopic(topic) ? topic : null;
  }

  if (formData.has("video")) {
    const videoInput = str(formData, "video", 4000);
    const source = str(formData, "video_source");
    if (source === "wistia" || source === "vimeo") {
      // A video from the teacher's Wistia / Vimeo library, kept in media_url.
      const ext = videoInput ? parseExternalVideo(source, videoInput) : null;
      if (videoInput && !ext) return { error: source === "wistia" ? ta.videoSource.wistiaInvalid : ta.videoSource.vimeoInvalid };
      update.video_id = null;
      update.media_url = ext ? encodeExternalVideo(ext) : "";
      if (current?.video_id || update.media_url !== (current?.media_url ?? "")) update.video_duration_seconds = null;
    } else {
      const videoId = videoInput ? parseVideoId(videoInput) : null;
      if (videoInput && !videoId) return { error: t.videoInvalid };
      update.video_id = videoId;
      if (kind === "video" && readExternalVideo(current?.media_url)) update.media_url = "";
      if (videoId !== (current?.video_id ?? null)) update.video_duration_seconds = null;
    }
  }
  if (formData.has("media_url")) {
    const raw = str(formData, "media_url", 4000);
    let media = "";
    if (raw && kind === "youtube") {
      const yt = parseYouTubeId(raw);
      if (!yt) return { error: ta.youtubeInvalid };
      media = yt;
    } else if (raw) {
      const url = parseEmbedUrl(raw);
      if (!url) return { error: ta.embedInvalid };
      media = url;
    }
    update.media_url = media;
  }

  // Switching away from a YouTube / audio / embed activity: forget its old link.
  if (!("media_url" in update) && current && current.kind !== kind && ["youtube", "audio", "embed"].includes(current.kind)) {
    update.media_url = "";
  }

  const { error } = await supabase.from("lessons").update(update).eq("id", id);
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

/** Creates an activity of the chosen type at the end of a unit, then opens its editor. */
export async function createActivity(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const unitId = str(formData, "unit_id");
  const kind = str(formData, "kind");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  if (!isActivityKind(kind)) return { error: t.error };
  const { data, error } = await supabase
    .from("lessons")
    .insert({ unit_id: unitId, title, kind, position: await nextPosition(supabase, "lessons", unitId) })
    .select("id")
    .single();
  if (error || !data) return { error: t.error };
  const afterId = str(formData, "after_id");
  if (afterId) await placeAfter(supabase, unitId, data.id as string, afterId);
  refresh();
  redirect(`/${locale}/admin/lessons/${data.id}`);
}

/** For "Upload file": makes an empty activity the file is then attached to. */
export async function createFileActivity(input: { locale: string; unitId: string; title: string; kind: string }) {
  const fd = new FormData();
  fd.set("locale", input.locale);
  const { supabase } = await adminContext(fd);
  const kind = isActivityKind(input.kind) ? input.kind : "file";
  const title = input.title.trim().slice(0, 160) || "File";
  const { data, error } = await supabase
    .from("lessons")
    .insert({ unit_id: input.unitId, title, kind, position: await nextPosition(supabase, "lessons", input.unitId) })
    .select("id")
    .single();
  if (error || !data) return { error: true as const };
  return { id: data.id as string };
}

export async function setUnitFree(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("units").update({ is_free: str(formData, "value") === "true" }).eq("id", str(formData, "id"));
  refresh();
}

export async function deleteLesson(formData: FormData) {
  const { locale, supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: lesson } = await supabase.from("lessons").select("units(subject_id)").eq("id", id).maybeSingle();
  const { data: materials } = await supabase.from("lesson_materials").select("storage_path").eq("lesson_id", id);
  await removeStoredFiles(supabase, (materials ?? []).map((m) => m.storage_path));
  const { data: thumb } = await supabase.from("lessons").select("thumbnail_path").eq("id", id).maybeSingle();
  if (thumb?.thumbnail_path) await supabase.storage.from(IMAGE_BUCKET).remove([thumb.thumbnail_path]);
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

// ---------------------------------------------------------------------------
// Questions (in the video or in the end-of-lesson quiz)
// ---------------------------------------------------------------------------

const QUESTION_TYPES = ["single", "multiple", "true_false", "short"] as const;

/** "1:30", "01:02:03" or "90" -> seconds; null when invalid. */
function parseMoment(value: string): number | null {
  const v = value.trim();
  if (/^\d{1,5}$/.test(v)) return Number(v);
  const m = v.match(/^(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)$/);
  if (!m) return null;
  return Number(m[1] ?? 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

export async function saveQuestion(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, locale } = await adminContext(formData);
  const t = getDictionary(locale).adminQuestions;
  const id = str(formData, "id");
  const lessonId = str(formData, "lesson_id");
  const placement = str(formData, "placement") === "video" ? "video" : "quiz";
  const type = str(formData, "type") as (typeof QUESTION_TYPES)[number];
  if (!QUESTION_TYPES.includes(type)) return { error: t.errPrompt };
  const prompt = str(formData, "prompt", 2000);
  if (!prompt) return { error: t.errPrompt };

  let atSeconds: number | null = null;
  if (placement === "video") {
    atSeconds = parseMoment(str(formData, "time", 12));
    if (atSeconds === null) return { error: t.errTime };
  }

  let options: { id: string; text: string }[] = [];
  let correct: string[] = [];
  if (type === "single" || type === "multiple") {
    const ids = formData.getAll("option_id").map(String);
    const texts = formData.getAll("option_text").map((v) => String(v).trim().slice(0, 500));
    const ticked = new Set(formData.getAll("correct").map(String));
    options = ids
      .map((oid, i) => ({ id: oid.replace(/[^a-z0-9]/gi, "").slice(0, 12), text: texts[i] ?? "" }))
      .filter((o) => o.id && o.text)
      .slice(0, 10);
    correct = options.filter((o) => ticked.has(o.id)).map((o) => o.id);
    if (options.length < 2 || correct.length === 0 || (type === "single" && correct.length !== 1)) return { error: t.errOptions };
  } else if (type === "true_false") {
    correct = [str(formData, "tf") === "false" ? "false" : "true"];
  } else {
    correct = str(formData, "accepted", 5000)
      .split("\n")
      .map((s) => s.trim().slice(0, 500))
      .filter(Boolean)
      .slice(0, 30);
    if (correct.length === 0) return { error: t.errAccepted };
  }

  const points = Math.min(100, Math.max(1, Math.round(Number(str(formData, "points")) || 1)));
  const row = {
    placement,
    at_seconds: atSeconds,
    type,
    prompt,
    options,
    explanation: str(formData, "explanation", 2000),
    points,
  };

  let questionId = id;
  if (id) {
    const { error } = await supabase.from("questions").update(row).eq("id", id);
    if (error) return { error: getDictionary(locale).adminCourses.error };
  } else {
    const { data: last } = await supabase
      .from("questions")
      .select("position")
      .eq("lesson_id", lessonId)
      .order("position", { ascending: false })
      .limit(1);
    const position = ((last?.[0]?.position as number | undefined) ?? -1) + 1;
    const { data, error } = await supabase
      .from("questions")
      .insert({ ...row, lesson_id: lessonId, position })
      .select("id")
      .single();
    if (error || !data) return { error: getDictionary(locale).adminCourses.error };
    questionId = data.id;
  }
  const { error: keyError } = await supabase.from("question_keys").upsert({ question_id: questionId, correct });
  if (keyError) return { error: getDictionary(locale).adminCourses.error };
  refresh();
  return { saved: true };
}

export async function deleteQuestion(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("questions").delete().eq("id", str(formData, "id"));
  refresh();
}

/** Reorders quiz questions (video questions are ordered by their moment). */
export async function moveQuestion(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const id = str(formData, "id");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const { data: q } = await supabase.from("questions").select("lesson_id").eq("id", id).maybeSingle();
  if (!q) return;
  const { data } = await supabase
    .from("questions")
    .select("id, position")
    .eq("lesson_id", q.lesson_id)
    .eq("placement", "quiz")
    .order("position")
    .order("created_at");
  const list = (data ?? []) as { id: string; position: number }[];
  const index = list.findIndex((s) => s.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return;
  [list[index], list[target]] = [list[target], list[index]];
  await Promise.all(
    list.map((item, position) => (item.position === position ? null : supabase.from("questions").update({ position }).eq("id", item.id))),
  );
  refresh();
}

// ---------------------------------------------------------------------------
// Course page layout (images are uploaded from the browser to the public
// "course-images" bucket; these actions only record them)
// ---------------------------------------------------------------------------

function bannerPaths(sections: PageSection[] | null) {
  return (sections ?? []).flatMap((sec) => (sec.type === "banner" && sec.image ? [sec.image] : []));
}

export async function saveCoursePage(input: { locale: string; subjectId: string; sections: unknown }): Promise<AdminFormState> {
  const fd = new FormData();
  fd.set("locale", input.locale);
  const { supabase, t } = await adminContext(fd);
  const sections = parseSections(input.sections, input.subjectId);
  if (!sections) return { error: t.error };
  const { data: before } = await supabase.from("subjects").select("page_sections").eq("id", input.subjectId).maybeSingle();
  const { error } = await supabase.from("subjects").update({ page_sections: sections }).eq("id", input.subjectId);
  if (error) return { error: t.error };
  // Banner images that are no longer on the page are deleted.
  const kept = new Set(bannerPaths(sections));
  const dropped = bannerPaths(parseSections(before?.page_sections, input.subjectId)).filter((p) => !kept.has(p));
  if (dropped.length) await supabase.storage.from(IMAGE_BUCKET).remove(dropped);
  refresh();
  return { saved: true };
}

/** Sets (or with null, removes) an activity's card image. */
export async function setLessonThumbnail(input: { locale: string; lessonId: string; path: string | null }): Promise<AdminFormState> {
  const fd = new FormData();
  fd.set("locale", input.locale);
  const { supabase, t } = await adminContext(fd);
  const { data: lesson } = await supabase.from("lessons").select("thumbnail_path, units(subject_id)").eq("id", input.lessonId).maybeSingle();
  const subjectId = (lesson?.units as unknown as { subject_id: string } | null)?.subject_id;
  if (!lesson || !subjectId) return { error: t.error };
  if (input.path !== null && !isCourseImagePath(input.path, subjectId)) return { error: t.error };
  const { error } = await supabase.from("lessons").update({ thumbnail_path: input.path }).eq("id", input.lessonId);
  if (error) return { error: t.error };
  if (lesson.thumbnail_path && lesson.thumbnail_path !== input.path) await supabase.storage.from(IMAGE_BUCKET).remove([lesson.thumbnail_path]);
  refresh();
  return { saved: true };
}

// ---------------------------------------------------------------------------
// Video uploads to Bunny Stream (the file goes from the browser to Bunny)
// ---------------------------------------------------------------------------

async function adminOnly(locale: string) {
  const fd = new FormData();
  fd.set("locale", locale);
  return adminContext(fd);
}

/** Creates the video at Bunny and returns a signed, time-limited upload permission. */
export async function startVideoUpload(input: { locale: string; title: string }): Promise<UploadTicket | { error: true }> {
  await adminOnly(input.locale);
  return (await createUploadTicket(input.title)) ?? { error: true };
}

/** A new permission for an upload that was interrupted (page closed, connection lost). */
export async function resumeVideoUpload(input: { locale: string; videoId: string }): Promise<UploadTicket | { error: true }> {
  await adminOnly(input.locale);
  const id = parseVideoId(input.videoId);
  return (id && renewUploadTicket(id)) || { error: true };
}

/** Attaches an uploaded Bunny video to the activity. */
export async function finishVideoUpload(input: { locale: string; lessonId: string; videoId: string }): Promise<AdminFormState> {
  const { supabase, t } = await adminOnly(input.locale);
  const id = parseVideoId(input.videoId);
  if (!id) return { error: t.error };
  const { data: current } = await supabase.from("lessons").select("media_url").eq("id", input.lessonId).maybeSingle();
  const update: Record<string, unknown> = { video_id: id, kind: "video", video_duration_seconds: null };
  if (readExternalVideo(current?.media_url)) update.media_url = "";
  const { error } = await supabase.from("lessons").update(update).eq("id", input.lessonId);
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function videoStatus(input: { locale: string; videoId: string }): Promise<BunnyVideoStatus | null> {
  await adminOnly(input.locale);
  const id = parseVideoId(input.videoId);
  return id ? getBunnyVideoStatus(id) : null;
}

// ---------------------------------------------------------------------------
// Video library
// ---------------------------------------------------------------------------

export async function renameLibraryVideo(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { t } = await adminContext(formData);
  const id = parseVideoId(str(formData, "id"));
  const title = str(formData, "title", 200);
  if (!id) return { error: t.error };
  if (!title) return { error: t.required };
  if (!(await renameBunnyVideo(id, title))) return { error: t.error };
  refresh();
  return { saved: true };
}

const THUMB_TYPES = ["image/jpeg", "image/png", "image/webp"];
/** Sets a library video's poster picture. The browser shrinks the picture first, so it stays small. */
export async function setLibraryThumbnail(formData: FormData): Promise<{ ok: true } | { error: string }> {
  const { t } = await adminContext(formData);
  const id = parseVideoId(str(formData, "id"));
  const image = formData.get("image");
  if (!id || !(image instanceof Blob) || !THUMB_TYPES.includes(image.type) || image.size === 0 || image.size > 4 * 1024 * 1024) return { error: t.error };
  if (!(await setBunnyThumbnail(id, image))) return { error: t.error };
  refresh();
  return { ok: true };
}

/** Deletes a video from Bunny; activities that used it lose their video. */
export async function deleteLibraryVideo(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const id = parseVideoId(str(formData, "id"));
  if (!id) return;
  if (await deleteBunnyVideo(id)) await supabase.from("lessons").update({ video_id: null, video_duration_seconds: null }).eq("video_id", id);
  refresh();
}

/** Library videos for the "Choose from the library" picker in the activity editor. */
export async function libraryVideos(input: { locale: string; search: string; page?: number }) {
  await adminOnly(input.locale);
  return listBunnyVideos({ search: input.search.trim(), page: input.page ?? 1, perPage: 30 });
}

// ---------------------------------------------------------------------------
// Pricing, enrollments, coupons and payments
// ---------------------------------------------------------------------------

function pricingFields(formData: FormData, t: { required: string }, tp: { badPrice: string }) {
  const title = str(formData, "title", 120);
  if (!title) return { error: t.required };
  const price = parsePrice(str(formData, "price"));
  const oldRaw = str(formData, "compare_at");
  const old = oldRaw ? parsePrice(oldRaw) : null;
  if (price === null || (oldRaw && old === null)) return { error: tp.badPrice };
  const currency = CURRENCIES.find((c) => c === str(formData, "currency")) ?? "MAD";
  const days = parseInt(str(formData, "access_days"), 10);
  return {
    values: {
      title,
      description: str(formData, "description", 500),
      price_cents: price,
      compare_at_cents: old && old > price ? old : null,
      currency,
      access_days: Number.isFinite(days) && days > 0 ? Math.min(days, 3650) : null,
    },
  };
}

export async function addPricingOption(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const subjectId = str(formData, "subject_id");
  const f = pricingFields(formData, t, getDictionary(locale).pricing);
  if ("error" in f) return { error: f.error };
  const { count } = await supabase.from("pricing_options").select("id", { count: "exact", head: true }).eq("subject_id", subjectId);
  const { error } = await supabase.from("pricing_options").insert({ ...f.values, subject_id: subjectId, position: count ?? 0 });
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function updatePricingOption(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const f = pricingFields(formData, t, getDictionary(locale).pricing);
  if ("error" in f) return { error: f.error };
  const { error } = await supabase.from("pricing_options").update(f.values).eq("id", str(formData, "id"));
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function setPricingActive(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("pricing_options").update({ is_active: str(formData, "value") === "true" }).eq("id", str(formData, "id"));
  refresh();
}

export async function deletePricingOption(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("pricing_options").delete().eq("id", str(formData, "id"));
  refresh();
}

/** Enrolls a student by email (paid in person, a gift…). */
export async function enrollByEmail(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const email = str(formData, "email", 320).toLowerCase();
  const { data: student } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (!student) return { error: getDictionary(locale).enrolled.notFound };
  const { error } = await supabase
    .from("enrollments")
    .upsert({ user_id: student.id, subject_id: str(formData, "subject_id"), source: "manual", expires_at: null }, { onConflict: "user_id,subject_id" });
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function unenroll(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("enrollments").delete().eq("user_id", str(formData, "user_id")).eq("subject_id", str(formData, "subject_id"));
  refresh();
}

export async function addCoupon(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const tp = getDictionary(locale).payments;
  const code = normalizeCoupon(str(formData, "code", 40));
  if (!COUPON_RE.test(code)) return { error: tp.badCode };
  const percent = parseInt(str(formData, "percent_off"), 10);
  if (!(percent >= 1 && percent <= 100)) return { error: t.error };
  const maxUses = parseInt(str(formData, "max_uses"), 10);
  const expires = str(formData, "expires_at");
  const { error } = await supabase.from("coupons").insert({
    code,
    percent_off: percent,
    subject_id: str(formData, "subject_id") || null,
    max_uses: maxUses > 0 ? maxUses : null,
    expires_at: /^\d{4}-\d{2}-\d{2}$/.test(expires) ? `${expires}T23:59:59Z` : null,
  });
  if (error) return { error: error.code === "23505" ? tp.taken : t.error };
  refresh();
  return { saved: true };
}

export async function setCouponActive(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("coupons").update({ is_active: str(formData, "value") === "true" }).eq("id", str(formData, "id"));
  refresh();
}

export async function deleteCoupon(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("coupons").delete().eq("id", str(formData, "id"));
  refresh();
}

export async function savePaymentSettings(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const { error } = await supabase
    .from("payment_settings")
    .update({
      // One box per bank after setup file 18, the older bank/CashPlus pair before.
      ...(formData.has("cih")
        ? { cih_details: str(formData, "cih", 2000), attijari_details: str(formData, "attijari", 2000) }
        : { bank_details: str(formData, "bank", 2000), cashplus_details: str(formData, "cashplus", 2000) }),
      cod_details: str(formData, "cod", 2000),
      methods: PAYMENT_METHODS.filter((m) => formData.get(`method_${m}`) === "on"),
      updated_at: new Date().toISOString(),
    })
    .eq("id", true);
  if (error) return { error: t.error };
  // Saved separately so the rest still saves before setup file 16 is run.
  const note = str(formData, "cod_note", 1000);
  const { error: noteError } = await supabase.from("payment_settings").update({ cod_note: note }).eq("id", true);
  if (noteError && note) return { error: getDictionary(locale).payments.codNoteSetup };
  refresh();
  return { saved: true };
}

/** Approve (enrolls the student) or reject a transfer. */
export async function decidePayment(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.rpc("decide_payment", {
    payment_id: str(formData, "id"),
    approve: str(formData, "decision") === "approve",
    note: str(formData, "note", 500),
  });
  refresh();
}


/** Certificate options of a course. */
export async function updateCertificateSettings(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const id = str(formData, "id");
  const { error } = await supabase
    .from("subjects")
    .update({ certificate_enabled: formData.get("certificate_enabled") === "on", certificate_title: str(formData, "certificate_title", 120), certificate_signer: str(formData, "certificate_signer", 120) })
    .eq("id", id);
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

/** Takes back a certificate (the student can claim it again if they still qualify). */
export async function revokeCertificate(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const code = str(formData, "code", 20);
  if (code) await supabase.from("certificates").delete().eq("code", code);
  refresh();
}

// ---------------------------------------------------------------------------
// Copy and paste: an activity into any unit, a unit into any course
// ---------------------------------------------------------------------------

const CLIP_COOKIE = "lu_admin_clip";

export type Clipboard = { type: "lesson" | "unit"; id: string; title: string };

/** What the teacher last copied (kept for a week in this browser). */
export async function readClipboard(): Promise<Clipboard | null> {
  const raw = (await cookies()).get(CLIP_COOKIE)?.value;
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Clipboard;
    return (v.type === "lesson" || v.type === "unit") && typeof v.id === "string" ? v : null;
  } catch {
    return null;
  }
}

export async function copyItem(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const type = str(formData, "type") === "unit" ? "unit" : "lesson";
  const id = str(formData, "id");
  const { data } = await supabase.from(type === "unit" ? "units" : "lessons").select("title").eq("id", id).maybeSingle();
  if (!data) return;
  (await cookies()).set(CLIP_COOKIE, JSON.stringify({ type, id, title: String(data.title).slice(0, 160) }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 3600,
  });
  refresh();
}

export async function clearClipboard(formData: FormData) {
  await adminContext(formData);
  (await cookies()).delete(CLIP_COOKIE);
  refresh();
}

type Db = Awaited<ReturnType<typeof createClient>>;

/** Last part of a storage path, safe to reuse in a new path. */
function baseName(path: string) {
  return (path.split("/").pop() || "file").replace(/[^\w.-]/g, "_");
}

/**
 * Copy one activity into a unit: its settings, text, video, quiz questions with
 * their answers, picture and downloadable files (files are copied, so deleting
 * one copy never breaks the other). Returns the new activity's id.
 */
async function duplicateLesson(supabase: Db, sourceId: string, unitId: string, subjectId: string, opts: { draft: boolean }) {
  const { data: src } = await supabase.from("lessons").select("*").eq("id", sourceId).maybeSingle();
  if (!src) return null;
  const { data: created, error } = await supabase
    .from("lessons")
    .insert({
      unit_id: unitId,
      title: src.title,
      summary: src.summary,
      body: src.body,
      kind: src.kind,
      topic: src.topic,
      video_id: src.video_id,
      video_duration_seconds: src.video_duration_seconds,
      media_url: src.media_url,
      is_prerequisite: src.is_prerequisite,
      is_published: opts.draft ? false : src.is_published,
      position: await nextPosition(supabase, "lessons", unitId),
    })
    .select("id")
    .single();
  if (error || !created) return null;
  const newId = created.id as string;

  // Picture: copied into the target course's image folder.
  if (src.thumbnail_path) {
    const to = `${subjectId}/copy-${crypto.randomUUID()}-${baseName(src.thumbnail_path)}`;
    const { error: e } = await supabase.storage.from(IMAGE_BUCKET).copy(src.thumbnail_path, to);
    if (!e) await supabase.from("lessons").update({ thumbnail_path: to }).eq("id", newId);
  }

  // Quiz and in-video questions, with their answer keys.
  const { data: questions } = await supabase.from("questions").select("*").eq("lesson_id", sourceId).order("position");
  if (questions?.length) {
    const { data: keys } = await supabase.from("question_keys").select("question_id, correct").in("question_id", questions.map((q) => q.id));
    const keyOf = new Map((keys ?? []).map((k) => [k.question_id as string, k.correct]));
    for (const q of questions) {
      const { data: nq } = await supabase
        .from("questions")
        .insert({
          lesson_id: newId,
          placement: q.placement,
          at_seconds: q.at_seconds,
          position: q.position,
          type: q.type,
          prompt: q.prompt,
          options: q.options,
          explanation: q.explanation,
          points: q.points,
        })
        .select("id")
        .single();
      if (nq && keyOf.has(q.id)) await supabase.from("question_keys").insert({ question_id: nq.id, correct: keyOf.get(q.id) });
    }
  }

  // Downloadable files.
  const { data: materials } = await supabase.from("lesson_materials").select("*").eq("lesson_id", sourceId).order("position");
  for (const m of materials ?? []) {
    const to = `${newId}/${crypto.randomUUID()}-${baseName(m.storage_path)}`;
    const { error: e } = await supabase.storage.from("materials").copy(m.storage_path, to);
    if (e) continue;
    await supabase.from("lesson_materials").insert({
      lesson_id: newId,
      file_name: m.file_name,
      storage_path: to,
      size_bytes: m.size_bytes,
      mime_type: m.mime_type,
      position: m.position,
    });
  }
  return newId;
}

/** Paste the copied activity at the end of a unit, as a draft. */
export async function pasteLesson(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const clip = await readClipboard();
  const unitId = str(formData, "unit_id");
  if (!clip || clip.type !== "lesson") return { error: t.error };
  const { data: unit } = await supabase.from("units").select("subject_id").eq("id", unitId).maybeSingle();
  if (!unit) return { error: t.error };
  const id = await duplicateLesson(supabase, clip.id, unitId, unit.subject_id as string, { draft: true });
  if (!id) return { error: t.error };
  refresh();
  return { saved: true };
}

/** Paste the copied unit, with all its activities, at the end of a course, as a draft. */
export async function pasteUnit(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const clip = await readClipboard();
  const subjectId = str(formData, "subject_id");
  if (!clip || clip.type !== "unit") return { error: t.error };
  const { data: src } = await supabase.from("units").select("*").eq("id", clip.id).maybeSingle();
  const { data: subject } = await supabase.from("subjects").select("id").eq("id", subjectId).maybeSingle();
  if (!src || !subject) return { error: t.error };
  const { data: unit, error } = await supabase
    .from("units")
    .insert({
      subject_id: subjectId,
      title: src.title,
      description: src.description,
      is_free: src.is_free,
      is_published: false,
      position: await nextPosition(supabase, "units", subjectId),
    })
    .select("id")
    .single();
  if (error || !unit) return { error: t.error };
  const { data: lessons } = await supabase.from("lessons").select("id").eq("unit_id", src.id).order("position");
  for (const l of lessons ?? []) await duplicateLesson(supabase, l.id as string, unit.id as string, subjectId, { draft: false });
  refresh();
  return { saved: true };
}

// ---------------------------------------------------------------------------
// Quick actions on one activity (course outline toolbar)
// ---------------------------------------------------------------------------

async function lessonIdsOf(supabase: Db, unitId: string) {
  const { data } = await supabase.from("lessons").select("id").eq("unit_id", unitId).order("position").order("created_at");
  return (data ?? []).map((l) => l.id as string);
}

/** Give the activities of a unit the positions 0..n-1 in this order (and move any into it). */
async function writeLessonOrder(supabase: Db, unitId: string, ids: string[]) {
  await Promise.all(ids.map((id, position) => supabase.from("lessons").update({ unit_id: unitId, position }).eq("id", id)));
}

/** Put an activity (already in the unit) right after another one. */
async function placeAfter(supabase: Db, unitId: string, id: string, afterId: string) {
  const ids = (await lessonIdsOf(supabase, unitId)).filter((x) => x !== id);
  const at = ids.indexOf(afterId);
  if (at < 0) return;
  ids.splice(at + 1, 0, id);
  await writeLessonOrder(supabase, unitId, ids);
}

/** Drag and drop: put an activity at a given place in a unit (the same unit or another one). */
export async function placeLesson(input: { locale: string; lessonId: string; unitId: string; index: number }) {
  const fd = new FormData();
  fd.set("locale", input.locale);
  const { supabase } = await adminContext(fd);
  const { data: unit } = await supabase.from("units").select("id").eq("id", input.unitId).maybeSingle();
  const { data: lesson } = await supabase.from("lessons").select("id, unit_id").eq("id", input.lessonId).maybeSingle();
  if (!unit || !lesson) return { error: true as const };
  const ids = (await lessonIdsOf(supabase, input.unitId)).filter((x) => x !== input.lessonId);
  const index = Math.max(0, Math.min(ids.length, Math.floor(Number(input.index) || 0)));
  ids.splice(index, 0, input.lessonId);
  await writeLessonOrder(supabase, input.unitId, ids);
  if (lesson.unit_id !== input.unitId) await writeLessonOrder(supabase, lesson.unit_id as string, await lessonIdsOf(supabase, lesson.unit_id as string));
  refresh();
  return { ok: true as const };
}

/** "Move to": send an activity to the end of another unit, in this course or another one. */
export async function moveLessonTo(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, t } = await adminContext(formData);
  const lessonId = str(formData, "lesson_id");
  const unitId = str(formData, "unit_id");
  if (!lessonId || !unitId) return { error: t.required };
  const res = await placeLesson({ locale, lessonId, unitId, index: Number.MAX_SAFE_INTEGER });
  return "error" in res ? { error: t.error } : { saved: true };
}

/** Duplicate an activity right below itself, as a draft. */
export async function duplicateLessonBelow(formData: FormData) {
  const { supabase, t } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: src } = await supabase.from("lessons").select("unit_id, title, units(subject_id)").eq("id", id).maybeSingle();
  if (!src) return;
  const subjectId = (src.units as unknown as { subject_id: string } | null)?.subject_id ?? "";
  const newId = await duplicateLesson(supabase, id, src.unit_id as string, subjectId, { draft: true });
  if (!newId) return;
  await supabase.from("lessons").update({ title: `${src.title} ${t.copySuffix}`.slice(0, 160) }).eq("id", newId);
  await placeAfter(supabase, src.unit_id as string, newId, id);
  refresh();
}

/** Paste the copied activity right below this one, as a draft. */
export async function pasteLessonBelow(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const clip = await readClipboard();
  const afterId = str(formData, "id");
  if (!clip || clip.type !== "lesson") return;
  const { data: after } = await supabase.from("lessons").select("unit_id, units(subject_id)").eq("id", afterId).maybeSingle();
  if (!after) return;
  const subjectId = (after.units as unknown as { subject_id: string } | null)?.subject_id ?? "";
  const newId = await duplicateLesson(supabase, clip.id, after.unit_id as string, subjectId, { draft: true });
  if (newId) await placeAfter(supabase, after.unit_id as string, newId, afterId);
  refresh();
}

/**
 * "New unit below": start a new unit right after this activity's unit. The
 * activities after this one move into it, so the outline reads the same, split
 * in two. The new unit keeps the published and free settings of the old one.
 */
export async function splitUnitAfter(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const lessonId = str(formData, "lesson_id");
  const title = str(formData, "title", 160);
  if (!title) return { error: t.required };
  const { data: lesson } = await supabase.from("lessons").select("unit_id").eq("id", lessonId).maybeSingle();
  if (!lesson) return { error: t.error };
  const { data: unit } = await supabase.from("units").select("id, subject_id, is_published, is_free").eq("id", lesson.unit_id).maybeSingle();
  if (!unit) return { error: t.error };
  const { data: created, error } = await supabase
    .from("units")
    .insert({ subject_id: unit.subject_id, title, is_published: unit.is_published, is_free: unit.is_free, position: await nextPosition(supabase, "units", unit.subject_id as string) })
    .select("id")
    .single();
  if (error || !created) return { error: t.error };
  const { data: units } = await supabase.from("units").select("id").eq("subject_id", unit.subject_id).order("position").order("created_at");
  const order = (units ?? []).map((u) => u.id as string).filter((x) => x !== created.id);
  order.splice(order.indexOf(unit.id as string) + 1, 0, created.id as string);
  await Promise.all(order.map((id, position) => supabase.from("units").update({ position }).eq("id", id)));
  const ids = await lessonIdsOf(supabase, unit.id as string);
  const rest = ids.slice(ids.indexOf(lessonId) + 1);
  if (rest.length) await writeLessonOrder(supabase, created.id as string, rest);
  refresh();
  return { saved: true };
}

/** Publish every draft activity of a unit at once. */
export async function publishUnitLessons(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("lessons").update({ is_published: true }).eq("unit_id", str(formData, "id")).eq("is_published", false);
  refresh();
}

// ---------------------------------------------------------------------------
// Student profile (admin): name, enrolment, private tags and notes
// ---------------------------------------------------------------------------

export async function updateStudent(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const name = str(formData, "full_name", 120);
  if (!name) return { error: t.required };
  const { data, error } = await supabase.from("profiles").update({ full_name: name }).eq("id", str(formData, "id")).select("id");
  if (error || !data?.length) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function enrollStudent(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const subjectId = str(formData, "subject_id");
  if (!subjectId) return { error: t.required };
  const { error } = await supabase
    .from("enrollments")
    .upsert({ user_id: str(formData, "user_id"), subject_id: subjectId, source: "manual", expires_at: null }, { onConflict: "user_id,subject_id" });
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function addStudentTag(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const tag = str(formData, "tag", 40).replace(/\s+/g, " ");
  if (!tag) return { error: t.required };
  const { error } = await supabase.from("student_tags").upsert({ student_id: str(formData, "student_id"), tag }, { onConflict: "student_id,tag" });
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function removeStudentTag(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("student_tags").delete().eq("student_id", str(formData, "student_id")).eq("tag", str(formData, "tag", 40));
  refresh();
}

export async function addStudentNote(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const body = str(formData, "body", 2000);
  if (!body) return { error: t.required };
  const me = await getCurrentProfile();
  const { error } = await supabase.from("student_notes").insert({ student_id: str(formData, "student_id"), author_id: me?.id ?? null, body });
  if (error) return { error: t.error };
  refresh();
  return { saved: true };
}

export async function deleteStudentNote(formData: FormData) {
  const { supabase } = await adminContext(formData);
  await supabase.from("student_notes").delete().eq("id", str(formData, "id"));
  refresh();
}

// ---------------------------------------------------------------------------
// "Manage user": reset password email, anonymize, delete
// ---------------------------------------------------------------------------

/** Sends the student the usual "choose a new password" email, in their language. */
export async function sendStudentPasswordReset(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await adminContext(formData);
  const { data: student } = await supabase.from("profiles").select("email, locale").eq("id", str(formData, "id")).maybeSingle();
  if (!student) return { error: t.error };
  const { error } = await supabase.auth.resetPasswordForEmail(student.email as string, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/${student.locale}/reset-password`,
  });
  if (error) return { error: t.error };
  return { saved: true };
}

/** Checks the typed confirmation against the student's email before anything irreversible. */
async function confirmedStudent(formData: FormData) {
  const { locale, supabase, t } = await adminContext(formData);
  const id = str(formData, "id");
  const { data: student } = await supabase.from("profiles").select("email, role").eq("id", id).maybeSingle();
  const typed = str(formData, "confirm", 320).toLowerCase();
  const ok = Boolean(student && student.role !== "admin" && typed && typed === String(student.email).toLowerCase());
  return { locale, supabase, t, id, ok, tm: getDictionary(locale).studentProfile.manage };
}

/** Deletes every payment receipt file a student uploaded. */
async function removeReceipts(supabase: Awaited<ReturnType<typeof createClient>>, id: string) {
  const { data: files } = await supabase.storage.from("receipts").list(id, { limit: 1000 });
  if (files?.length) await supabase.storage.from("receipts").remove(files.map((f) => `${id}/${f.name}`));
}

export async function anonymizeStudent(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, id, ok, tm, t } = await confirmedStudent(formData);
  if (!ok) return { error: tm.confirmMismatch };
  // Payment receipts show the student's name and bank details: remove them too.
  await removeReceipts(supabase, id);
  const { error } = await supabase.rpc("anonymize_student", { target: id });
  if (error) return { error: /function|schema cache/i.test(error.message) ? tm.setupNeeded : t.error };
  refresh();
  return { saved: true };
}

export async function deleteStudent(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, id, ok, tm, t } = await confirmedStudent(formData);
  if (!ok) return { error: tm.confirmMismatch };
  // Payment receipts live in storage: remove them first, then the account.
  await removeReceipts(supabase, id);
  const { error } = await supabase.rpc("delete_student", { target: id });
  if (error) return { error: /function|schema cache/i.test(error.message) ? tm.setupNeeded : t.error };
  refresh();
  redirect(`/${locale}/admin/students`);
}

// ---------------------------------------------------------------------------
// "Add user": create a student account by invitation, with optional extras
// ---------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Creates the account by sending a one-time sign-in link (no secret key
 * needed). A separate client with no cookies is used so the admin's own
 * session is never touched. The student lands on "choose your password".
 */
export async function addUser(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { locale, supabase, t } = await adminContext(formData);
  const tu = getDictionary(locale).addUser;

  const first = str(formData, "first_name", 60);
  const last = str(formData, "last_name", 60);
  const email = str(formData, "email", 320).toLowerCase();
  const lang = isLocale(str(formData, "language")) ? str(formData, "language") : locale;
  if (!first) return { error: tu.needName };
  if (!EMAIL_RE.test(email)) return { error: tu.badEmail };

  const subjects = [...new Set(formData.getAll("subjects").filter((v): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/.test(v)))].slice(0, 50);
  let expiresAt: string | null = null;
  if (formData.get("set_expiry") === "on") {
    const d = str(formData, "expires_at");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || new Date(`${d}T23:59:59Z`).getTime() < Date.now()) return { error: tu.badDate };
    expiresAt = `${d}T23:59:59Z`;
  }
  const withPayment = formData.get("payment") === "on" && subjects.length > 0;
  const amount = withPayment ? parsePrice(str(formData, "amount", 20)) : 0;
  const method = str(formData, "method");
  if (withPayment && (amount === null || !PAYMENT_METHODS.includes(method as (typeof PAYMENT_METHODS)[number]))) return { error: tu.badAmount };

  const { data: existing } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (existing) return { error: tu.exists };

  const inviter = createPlainClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: "implicit" },
  });
  const { error: inviteError } = await inviter.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/${lang}/reset-password`,
      data: { full_name: `${first} ${last}`.trim(), locale: lang, needs_password: true },
    },
  });
  if (inviteError) return { error: inviteError.status === 429 ? tu.rateLimit : tu.inviteFailed };

  const { data: created } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (!created) return { error: t.error };
  const id = created.id as string;
  let partial = false;

  const tags = [...new Set(str(formData, "tags", 400).split(/[,،]/).map((s) => s.trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean))].slice(0, 20);
  if (tags.length) {
    const { error } = await supabase.from("student_tags").insert(tags.map((tag) => ({ student_id: id, tag })));
    if (error) partial = true;
  }
  for (const subjectId of subjects) {
    const { error } = await supabase.from("enrollments").upsert({ user_id: id, subject_id: subjectId, source: "manual", expires_at: expiresAt }, { onConflict: "user_id,subject_id" });
    if (error) partial = true;
    if (withPayment) {
      const { error: payError } = await supabase.rpc("admin_record_payment", { target: id, target_subject: subjectId, amount, pay_method: method, note: "" });
      if (payError) partial = true;
    }
    if (formData.get("complete") === "on") {
      const { error: doneError } = await supabase.rpc("admin_complete_course", { target: id, target_subject: subjectId });
      if (doneError) partial = true;
    }
  }
  const note = str(formData, "note", 2000);
  if (note) {
    const me = await getCurrentProfile();
    const { error } = await supabase.from("student_notes").insert({ student_id: id, author_id: me?.id, body: note });
    if (error) partial = true;
  }

  refresh();
  redirect(`/${locale}/admin/students/${id}?added=${partial ? "partial" : "1"}`);
}

/** Clears a student's devices (new phone, etc.) so they can sign in on 2 new ones. */
export async function clearStudentDevices(formData: FormData) {
  const { supabase } = await adminContext(formData);
  const id = formData.get("studentId");
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id)) return;
  await supabase.rpc("admin_clear_devices", { p_user: id });
  revalidatePath("/[locale]/admin/students/[studentId]", "page");
}

/** The course outline's List / Grid choice, kept for a year. */
export async function setOutlineView(view: "list" | "grid") {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") return;
  (await cookies()).set(OUTLINE_VIEW_COOKIE, view === "grid" ? "grid" : "list", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
