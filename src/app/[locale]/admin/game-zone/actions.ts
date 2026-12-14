"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminMessage, filterBank, formPayload, isQType, normalizeForm, readBankFilter, STATUSES, type QStatus, type QuestionForm } from "@/lib/game-zone/admin";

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
  const r = await call<{ id: string; created: boolean; warnings: string[] }>("gz_admin_save", { p: formPayload(normalizeForm(form)) });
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

// --- Games --------------------------------------------------------------------

export type GameInput = {
  id: string;
  title: string;
  description: string;
  instructions: string;
  thumbnail_path: string | null;
  category: string;
  /** Only questions of the category (skill) can be placed in and played by this game. */
  category_only?: boolean;
  difficulty: "easy" | "medium" | "hard" | "mixed";
  units: number[];
  position: number;
  is_published: boolean;
  is_active: boolean;
};

const SLUG_RE = /^[a-z0-9-]{2,40}$/;
const GAME_DIFFICULTIES = ["easy", "medium", "hard", "mixed"];

function checkGame(g: GameInput): string | null {
  if (!SLUG_RE.test(g?.id ?? "")) return "The address may only use small letters, numbers and dashes (2 to 40 characters), e.g. word-race.";
  const title = (g.title ?? "").trim();
  if (!title || title.length > 120) return "Give the game a title (120 characters at most).";
  if ((g.description ?? "").length > 2000) return "The description is too long (2000 characters at most).";
  if ((g.instructions ?? "").length > 4000) return "The instructions are too long (4000 characters at most).";
  if (!GAME_DIFFICULTIES.includes(g.difficulty)) return "Choose a difficulty.";
  if (!/^[a-z_]{2,30}$/.test(g.category ?? "")) return "Choose a category.";
  const units = [...new Set((g.units ?? []).map(Number))];
  if (!units.length || units.some((u) => !Number.isInteger(u) || u < 1 || u > 10)) return "Tick at least one unit.";
  if (g.thumbnail_path && (!g.thumbnail_path.startsWith(`game-zone/${g.id}/`) || g.thumbnail_path.includes("..") || !/^[\w./-]+$/.test(g.thumbnail_path)))
    return "The picture could not be used. Upload it again.";
  return null;
}

/** Only files in the game's own folder are ever removed. */
const ownPicture = (id: string, path: string) => path.startsWith(`game-zone/${id}/`) && !path.includes("..");

function gameRow(g: GameInput) {
  return {
    title: g.title.trim(),
    description: (g.description ?? "").trim(),
    instructions: (g.instructions ?? "").trim(),
    thumbnail_path: g.thumbnail_path || null,
    category: g.category,
    category_only: g.category_only === true,
    difficulty: g.difficulty,
    units: [...new Set(g.units.map(Number))].sort((a, b) => a - b),
    position: Math.max(0, Math.min(1000, Math.round(Number(g.position) || 0))),
    is_published: g.is_published === true,
    is_active: g.is_active !== false,
  };
}

/** Creates a game (with its 5 default stages and XP rules) or updates one. The address never changes. */
export async function saveGame(g: GameInput, isNew: boolean): Promise<AdminResult<{ id: string }>> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  const bad = checkGame(g);
  if (bad) return { ok: false, error: bad };
  const row = gameRow(g);
  if (isNew) {
    const { error } = await supabase.from("gz_games").insert({ id: g.id, ...row });
    if (error) return { ok: false, error: error.code === "23505" ? `Another game already uses the address "${g.id}".` : adminMessage(error.message) };
  } else {
    const { data: before } = await supabase.from("gz_games").select("thumbnail_path").eq("id", g.id).maybeSingle();
    if (!before) return { ok: false, error: adminMessage("not_found") };
    const { error } = await supabase.from("gz_games").update(row).eq("id", g.id);
    if (error) return { ok: false, error: adminMessage(error.message) };
    // The old picture is no longer used.
    if (before.thumbnail_path && before.thumbnail_path !== row.thumbnail_path && ownPicture(g.id, before.thumbnail_path))
      await supabase.storage.from("course-images").remove([before.thumbnail_path]);
  }
  refresh();
  revalidatePath("/[locale]/games", "layout");
  return { ok: true, data: { id: g.id } };
}

/** Publish / unpublish, switch on / off. */
export async function setGameFlag(id: string, flag: "is_published" | "is_active", value: boolean): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!SLUG_RE.test(id) || !["is_published", "is_active"].includes(flag)) return { ok: false, error: adminMessage("not_found") };
  const { error, count } = await supabase.from("gz_games").update({ [flag]: value === true }, { count: "exact" }).eq("id", id);
  if (error) return { ok: false, error: adminMessage(error.message) };
  if (!count) return { ok: false, error: adminMessage("not_found") };
  refresh();
  revalidatePath("/[locale]/games", "layout");
  return { ok: true, data: undefined };
}

export async function duplicateGame(source: string, id: string, title: string): Promise<AdminResult<string>> {
  if (!SLUG_RE.test(source) || !SLUG_RE.test(id)) return { ok: false, error: "The address may only use small letters, numbers and dashes (2 to 40 characters)." };
  if (!title.trim() || title.length > 120) return { ok: false, error: "Give the copy a title." };
  const r = await call<null>("gz_admin_duplicate_game", { p_source: source, p_id: id, p_title: title.trim() });
  if (!r.ok) return r;
  refresh();
  return { ok: true, data: id };
}

export async function deleteGame(id: string): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!SLUG_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const { data: g } = await supabase.from("gz_games").select("thumbnail_path").eq("id", id).maybeSingle();
  const { error } = await supabase.rpc("gz_admin_delete_game", { p_id: id });
  if (error) return { ok: false, error: adminMessage(error.message) };
  if (g?.thumbnail_path && ownPicture(id, g.thumbnail_path)) await supabase.storage.from("course-images").remove([g.thumbnail_path]);
  refresh();
  revalidatePath("/[locale]/games", "layout");
  return { ok: true, data: undefined };
}

// --- Curriculum ---------------------------------------------------------------

export async function saveUnit(u: { unit: number; title: string; description: string; is_active: boolean }): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  const unit = Math.round(Number(u?.unit));
  const title = (u?.title ?? "").trim();
  if (!(unit >= 1 && unit <= 10)) return { ok: false, error: adminMessage("not_found") };
  if (!title || title.length > 80) return { ok: false, error: "Give the unit a title (80 characters at most)." };
  if ((u.description ?? "").length > 500) return { ok: false, error: "The description is too long (500 characters at most)." };
  const { error } = await supabase
    .from("gz_units")
    .update({ title, description: (u.description ?? "").trim(), is_active: u.is_active !== false })
    .eq("unit", unit);
  if (error) return { ok: false, error: adminMessage(error.message) };
  refresh();
  revalidatePath("/[locale]/games", "layout");
  return { ok: true, data: undefined };
}

const AREA_RE = /^[a-z_]{2,30}$/;

export async function saveArea(
  a: { id: string; title: string; description: string; position: number; is_active: boolean },
  isNew: boolean,
): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!AREA_RE.test(a?.id ?? "")) return { ok: false, error: "The skill ID may only use small letters and _ (2 to 30 characters), e.g. listening." };
  const title = (a.title ?? "").trim();
  if (!title || title.length > 60) return { ok: false, error: "Give the skill a name (60 characters at most)." };
  if ((a.description ?? "").length > 500) return { ok: false, error: "The description is too long (500 characters at most)." };
  const row = { title, description: (a.description ?? "").trim(), position: Math.max(0, Math.min(100, Math.round(Number(a.position) || 0))), is_active: a.is_active !== false };
  const { error } = isNew ? await supabase.from("gz_areas").insert({ id: a.id, ...row }) : await supabase.from("gz_areas").update(row).eq("id", a.id);
  if (error) return { ok: false, error: error.code === "23505" ? `A skill with the ID "${a.id}" already exists.` : adminMessage(error.message) };
  refresh();
  return { ok: true, data: undefined };
}

export async function deleteArea(id: string): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!AREA_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const [{ count: q }, { count: g }] = await Promise.all([
    supabase.from("gz_questions").select("id", { count: "exact", head: true }).eq("area", id),
    supabase.from("gz_games").select("id", { count: "exact", head: true }).eq("category", id),
  ]);
  if ((q ?? 0) + (g ?? 0) > 0)
    return { ok: false, error: `This skill is used by ${q ?? 0} question(s) and ${g ?? 0} game(s). Switch it off instead, or move them to another skill first.` };
  const { error } = await supabase.from("gz_areas").delete().eq("id", id);
  if (error) return { ok: false, error: adminMessage(error.message) };
  refresh();
  return { ok: true, data: undefined };
}

// --- Stages -------------------------------------------------------------------

export type StageInput = {
  game_id: string;
  stage: number;
  title: string;
  label: string;
  tagline: string;
  description: string;
  how_to: string[];
  hint_ar: string;
  need: number;
  time_factor: number;
  level_shift: number;
  order_mode: "random" | "fixed";
  is_active: boolean;
};

/** Saves a stage's texts and rules. The stage number and its kind (matching boards or single questions) never change. */
export async function saveStage(s: StageInput): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!SLUG_RE.test(s?.game_id ?? "") || !(s.stage >= 1 && s.stage <= 5)) return { ok: false, error: adminMessage("not_found") };
  const title = (s.title ?? "").trim();
  if (!title || title.length > 80) return { ok: false, error: "Give the stage a title (80 characters at most)." };
  if ((s.label ?? "").length > 60) return { ok: false, error: "The skill label is too long (60 characters at most)." };
  if ((s.tagline ?? "").length > 160) return { ok: false, error: "The tagline is too long (160 characters at most)." };
  if ((s.description ?? "").length > 1000) return { ok: false, error: "The description is too long (1000 characters at most)." };
  if ((s.hint_ar ?? "").length > 400) return { ok: false, error: "The Arabic hint is too long (400 characters at most)." };
  const howTo = (s.how_to ?? []).map((x) => String(x).trim()).filter(Boolean);
  if (howTo.length > 6 || howTo.some((x) => x.length > 200)) return { ok: false, error: "Keep the “how to play” list to 6 short steps." };
  const need = Math.round(Number(s.need));
  if (!(need >= 1 && need <= 50)) return { ok: false, error: "Correct answers needed must be between 1 and 50." };
  const tf = Math.round(Number(s.time_factor) * 100) / 100;
  if (!(tf >= 0.3 && tf <= 3)) return { ok: false, error: "The timer must be between 0.3× and 3×." };
  const shift = Math.round(Number(s.level_shift));
  if (![-1, 0, 1].includes(shift)) return { ok: false, error: "Choose a level." };
  if (!["random", "fixed"].includes(s.order_mode)) return { ok: false, error: "Choose a question order." };
  const { error, count } = await supabase
    .from("gz_stages")
    .update(
      {
        title,
        label: (s.label ?? "").trim(),
        tagline: (s.tagline ?? "").trim(),
        description: (s.description ?? "").trim(),
        how_to: howTo,
        hint_ar: (s.hint_ar ?? "").trim(),
        need,
        time_factor: tf,
        level_shift: shift,
        order_mode: s.order_mode,
        is_active: s.is_active !== false,
      },
      { count: "exact" },
    )
    .eq("game_id", s.game_id)
    .eq("stage", s.stage);
  if (error) return { ok: false, error: adminMessage(error.message) };
  if (!count) return { ok: false, error: adminMessage("not_found") };
  refresh();
  revalidatePath("/[locale]/games", "layout");
  return { ok: true, data: undefined };
}

/** The questions of one unit in one stage, in order (other units of the stage are untouched). */
export async function setStageQuestions(game: string, stage: number, unit: number, ids: string[]): Promise<AdminResult> {
  if (!SLUG_RE.test(game) || !(stage >= 1 && stage <= 5) || !(unit >= 1 && unit <= 10)) return { ok: false, error: adminMessage("not_found") };
  const clean = (Array.isArray(ids) ? ids : []).filter((i) => typeof i === "string" && ID_RE.test(i));
  if (clean.length !== ids.length || new Set(clean).size !== clean.length || clean.length > 500) return { ok: false, error: "The list of questions is not valid. Reload the page." };
  const r = await call<null>("gz_admin_set_stage_questions", { p_game: game, p_stage: stage, p_unit: unit, p_ids: clean });
  if (!r.ok) return r;
  refresh();
  return { ok: true, data: undefined };
}

// --- CSV import / export ------------------------------------------------------

export type ImportCheck = { row: number; errors: string[]; warnings: string[]; duplicate: boolean };
export type ImportSummary = { rows: number; created: number; updated: number; skipped: { row: number; reason: string[] }[] };

const MAX_IMPORT = 1000;
const validItems = (items: unknown) =>
  Array.isArray(items) && items.length > 0 && items.length <= MAX_IMPORT && items.every((x) => x && typeof x === "object" && !Array.isArray(x));

/** Checks rows without saving anything. Row numbers follow the array sent. */
export async function checkImport(items: Record<string, unknown>[]): Promise<AdminResult<ImportCheck[]>> {
  if (!validItems(items)) return { ok: false, error: `Send between 1 and ${MAX_IMPORT} rows.` };
  return call<ImportCheck[]>("gz_admin_check_questions", { p: items });
}

/** Saves the rows that pass the check; every other row comes back with its reason. */
export async function importQuestions(items: Record<string, unknown>[], keepDuplicates: boolean): Promise<AdminResult<ImportSummary>> {
  if (!validItems(items)) return { ok: false, error: `Send between 1 and ${MAX_IMPORT} rows.` };
  const r = await call<ImportSummary>("gz_admin_import_questions", { p: items, p_keep_duplicates: keepDuplicates === true });
  if (r.ok) {
    refresh();
    revalidatePath("/[locale]/games", "layout");
  }
  return r;
}

// --- Bulk Question Creator ---------------------------------------------------------

const MAX_BULK = 500;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const validForms = (forms: unknown): forms is QuestionForm[] =>
  Array.isArray(forms) && forms.length > 0 && forms.length <= MAX_BULK && forms.every((f) => f && typeof f === "object" && isQType((f as QuestionForm).qtype));

export type BulkResult = { created: number; updated: number; published: number; drafts: number; ids: string[] };

/** Checks questions of the bulk creator against the database rules (nothing is saved). */
export async function checkBulk(forms: QuestionForm[]): Promise<AdminResult<ImportCheck[]>> {
  if (!validForms(forms)) return { ok: false, error: `Send between 1 and ${MAX_BULK} questions.` };
  return call<ImportCheck[]>("gz_admin_check", { p: forms.map((f) => ({ ...formPayload(normalizeForm(f)), status: "draft" })) });
}

/**
 * Saves the bulk creator's questions in one transaction: all or none, once per batch id.
 * publish: rows with publish=false stay drafts (the teacher was shown which and why).
 */
export async function bulkCreate(
  forms: QuestionForm[],
  publish: boolean[],
  mode: "draft" | "published",
  batch: string,
  keepDuplicates: boolean,
): Promise<AdminResult<BulkResult>> {
  if (!validForms(forms) || !Array.isArray(publish) || publish.length !== forms.length) return { ok: false, error: `Send between 1 and ${MAX_BULK} questions.` };
  if (!UUID_RE.test(batch)) return { ok: false, error: "Missing batch id. Reload the page." };
  if (mode !== "draft" && mode !== "published") return { ok: false, error: "Choose to save as drafts or to publish." };
  const items = forms.map((f, i) => ({ ...formPayload(normalizeForm({ ...f, id: null })), status: mode === "published" && publish[i] === true ? "published" : "draft" }));
  const r = await call<BulkResult>("gz_admin_bulk_create", { p: items, p_status: mode, p_batch: batch, p_keep_duplicates: keepDuplicates === true });
  if (r.ok) {
    refresh();
    revalidatePath("/[locale]/games", "layout");
  }
  return r;
}

/** Editor forms of many questions (25 at a time). */
async function formsOf(supabase: NonNullable<Awaited<ReturnType<typeof adminClient>>>, ids: string[]): Promise<AdminResult<QuestionForm[]>> {
  const out: QuestionForm[] = [];
  for (let i = 0; i < ids.length; i += 25) {
    const batch = await Promise.all(ids.slice(i, i + 25).map((id) => supabase.rpc("gz_admin_form", { p_id: id })));
    for (const b of batch) {
      if (b.error) return { ok: false, error: adminMessage(b.error.message) };
      out.push(normalizeForm(b.data as QuestionForm));
    }
  }
  return { ok: true, data: out };
}

/** The questions the Question Bank shows with these filters (all pages), for the CSV export. */
export async function exportBank(sp: Record<string, string>): Promise<AdminResult<QuestionForm[]>> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  const f = readBankFilter(sp && typeof sp === "object" ? sp : {});
  const placed = f.game || f.stage ? "gz_game_questions!inner(game_id, stage)" : "gz_game_questions(game_id, stage)";
  const q = filterBank(supabase.from("gz_questions").select(`id, ${placed}`).order("unit").order("qtype").order("id").limit(5000), f);
  const { data, error } = await q;
  if (error) return { ok: false, error: adminMessage(error.message) };
  return formsOf(supabase, (data ?? []).map((r) => r.id as string));
}

export type BulkEdit = { unit?: number; area?: string; difficulty?: string; addStage?: { game: string; stage: number }; removeStage?: { game: string; stage: number } };

/**
 * Changes several questions at once. Each question is saved through the same
 * checks as the editor; the ones that cannot take the change come back with the reason.
 */
export async function bulkEditQuestions(ids: string[], change: BulkEdit): Promise<AdminResult<{ changed: number; refused: { id: string; reason: string }[] }>> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  const clean = (Array.isArray(ids) ? ids : []).filter((i) => typeof i === "string" && ID_RE.test(i)).slice(0, 100);
  if (!clean.length) return { ok: false, error: "Select at least one question." };
  const c = change ?? {};
  const stageOk = (s?: { game: string; stage: number }) => !s || (/^[a-z0-9-]{2,60}$/.test(s.game) && Number.isInteger(s.stage) && s.stage >= 1 && s.stage <= 5);
  if ((c.unit !== undefined && !(Number.isInteger(c.unit) && c.unit >= 1 && c.unit <= 10)) || (c.area !== undefined && !/^[a-z_]{2,30}$/.test(c.area)) ||
    (c.difficulty !== undefined && !["easy", "medium", "hard"].includes(c.difficulty)) || !stageOk(c.addStage) || !stageOk(c.removeStage))
    return { ok: false, error: "Choose what to change." };
  const forms = await formsOf(supabase, clean);
  if (!forms.ok) return forms;
  let changed = 0;
  const refused: { id: string; reason: string }[] = [];
  for (const f of forms.data) {
    const next: QuestionForm = { ...f };
    if (c.unit !== undefined) next.unit = c.unit;
    if (c.area !== undefined) next.area = c.area;
    if (c.difficulty !== undefined) next.difficulty = c.difficulty as QuestionForm["difficulty"];
    if (c.addStage && !next.placements.some((p) => p.game === c.addStage!.game && p.stage === c.addStage!.stage)) next.placements = [...next.placements, c.addStage];
    if (c.removeStage) next.placements = next.placements.filter((p) => !(p.game === c.removeStage!.game && p.stage === c.removeStage!.stage));
    const { error } = await supabase.rpc("gz_admin_save", { p: formPayload(next) });
    if (error) refused.push({ id: f.id ?? "", reason: adminMessage(error.message) });
    else changed++;
  }
  if (changed) refresh();
  return { ok: true, data: { changed, refused } };
}

/** Every question (optionally one unit) as the editor sees it, for the CSV export. */
export async function exportQuestions(unit: number | null, withArchived: boolean): Promise<AdminResult<QuestionForm[]>> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  let q = supabase.from("gz_questions").select("id").order("unit").order("qtype").order("id").limit(5000);
  if (unit !== null) {
    if (!(unit >= 1 && unit <= 10)) return { ok: false, error: "Choose a unit from 1 to 10." };
    q = q.eq("unit", unit);
  }
  if (!withArchived) q = q.neq("status", "archived");
  const { data, error } = await q;
  if (error) return { ok: false, error: adminMessage(error.message) };
  const ids = (data ?? []).map((r) => r.id as string);
  const out: QuestionForm[] = [];
  for (let i = 0; i < ids.length; i += 25) {
    const batch = await Promise.all(ids.slice(i, i + 25).map((id) => supabase.rpc("gz_admin_form", { p_id: id })));
    for (const b of batch) {
      if (b.error) return { ok: false, error: adminMessage(b.error.message) };
      out.push(b.data as QuestionForm);
    }
  }
  return { ok: true, data: out };
}

// --- Rewards ------------------------------------------------------------------

const REWARD_RULES = ["correct", "speed", "combo", "combo_every", "stage", "game", "fast_easy", "fast_medium", "fast_hard"] as const;
const ruleRange = (r: string): [number, number] => (r === "combo_every" ? [2, 20] : r.startsWith("fast_") ? [1, 120] : [0, 1000]);

/** XP values of one game. Only XP earned from now on changes: past XP stays. */
export async function saveRewardRules(game: string, values: Record<string, number>): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!SLUG_RE.test(game)) return { ok: false, error: adminMessage("not_found") };
  const rows = [];
  for (const rule of REWARD_RULES) {
    const v = Number(values?.[rule]);
    const [lo, hi] = ruleRange(rule);
    if (!Number.isInteger(v) || v < lo || v > hi) return { ok: false, error: `“${rule}” must be a whole number from ${lo} to ${hi}.` };
    rows.push({ game_id: game, rule, value: v });
  }
  const { error } = await supabase.from("gz_reward_rules").upsert(rows, { onConflict: "game_id,rule" });
  if (error) return { ok: false, error: adminMessage(error.message) };
  refresh();
  revalidatePath("/[locale]/games", "layout");
  return { ok: true, data: undefined };
}

export type BadgeInput = {
  id: string;
  title: string;
  description: string;
  icon: string;
  game_id: string | null;
  rule: "finish_game" | "perfect_game" | "finish_hard" | "xp_total" | "games_finished";
  threshold: number;
  position: number;
  is_active: boolean;
};
const BADGE_RULES = ["finish_game", "perfect_game", "finish_hard", "xp_total", "games_finished"];

export async function saveBadge(b: BadgeInput, isNew: boolean): Promise<AdminResult> {
  const supabase = await adminClient();
  if (!supabase) return { ok: false, error: adminMessage("not_allowed") };
  if (!/^[a-z0-9_]{2,40}$/.test(b?.id ?? "")) return { ok: false, error: "The badge ID may only use small letters, numbers and _ (2 to 40 characters)." };
  const title = (b.title ?? "").trim();
  if (!title || title.length > 60) return { ok: false, error: "Give the badge a name (60 characters at most)." };
  if ((b.description ?? "").length > 300) return { ok: false, error: "The description is too long (300 characters at most)." };
  const icon = (b.icon ?? "").trim() || "🏅";
  if ([...icon].length > 4) return { ok: false, error: "Use one emoji as the icon." };
  if (!BADGE_RULES.includes(b.rule)) return { ok: false, error: "Choose how the badge is earned." };
  if (b.game_id !== null && !SLUG_RE.test(b.game_id)) return { ok: false, error: "Choose a game." };
  const threshold = Math.round(Number(b.threshold) || 0);
  if (b.rule === "xp_total" && !(threshold >= 1 && threshold <= 1000000)) return { ok: false, error: "Give the XP needed (1 to 1,000,000)." };
  if (b.rule === "games_finished" && !(threshold >= 1 && threshold <= 10000)) return { ok: false, error: "Give the number of adventures needed (1 to 10,000)." };
  const row = {
    title,
    description: (b.description ?? "").trim(),
    icon,
    game_id: b.game_id,
    rule: b.rule,
    threshold: ["xp_total", "games_finished"].includes(b.rule) ? threshold : 0,
    position: Math.max(0, Math.min(1000, Math.round(Number(b.position) || 0))),
    is_active: b.is_active !== false,
  };
  const { error } = isNew ? await supabase.from("gz_badge_defs").insert({ id: b.id, ...row }) : await supabase.from("gz_badge_defs").update(row).eq("id", b.id);
  if (error) return { ok: false, error: error.code === "23505" ? `A badge with the ID "${b.id}" already exists.` : adminMessage(error.message) };
  refresh();
  return { ok: true, data: undefined };
}

export async function deleteBadge(id: string): Promise<AdminResult> {
  if (!/^[a-z0-9_]{2,40}$/.test(id)) return { ok: false, error: adminMessage("not_found") };
  const r = await call<null>("gz_admin_delete_badge", { p_id: id });
  if (!r.ok) return r;
  refresh();
  return { ok: true, data: undefined };
}

// --- Talk Town dialogues --------------------------------------------------------

const DIALOGUE_RE = /^[a-z0-9-]{3,50}$/;

export type DialogueTurn = { id?: string; npc: string; options: string[]; correct: number; explanation: string; status?: QStatus };
export type DialogueForm = {
  id?: string;
  topic: string;
  title: string;
  place: string;
  place_icon: string;
  character: string;
  character_icon: string;
  voice: "female" | "male";
  intro: string;
  outro: string;
  unit: number;
  difficulty: "easy" | "medium" | "hard";
  status: QStatus;
  turns: DialogueTurn[];
  /** Read only: answers given by students (a played dialogue cannot be deleted). */
  answered?: number;
  statuses?: QStatus[];
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/** Saves a whole dialogue: its scene and every line (gz_admin_save_dialogue checks everything again). */
export async function saveDialogue(form: DialogueForm): Promise<AdminResult<{ id: string; created: boolean; lines: number }>> {
  if (form?.id && !DIALOGUE_RE.test(form.id)) return { ok: false, error: "The dialogue ID may only use small letters, numbers and dashes." };
  if (!STATUSES.includes(form?.status)) return { ok: false, error: "Unknown status." };
  const turns = (Array.isArray(form?.turns) ? form.turns : []).slice(0, 20).map((t) => ({
    npc: str(t?.npc, 500),
    options: (Array.isArray(t?.options) ? t.options : []).slice(0, 6).map((o) => str(o, 300)),
    correct: Number.isInteger(t?.correct) ? t.correct : 0,
    explanation: str(t?.explanation, 1000),
  }));
  const p = {
    id: form.id || undefined,
    topic: str(form.topic, 40),
    title: str(form.title, 120),
    place: str(form.place, 60),
    place_icon: str(form.place_icon, 8),
    character: str(form.character, 60),
    character_icon: str(form.character_icon, 8),
    voice: form.voice === "male" ? "male" : "female",
    intro: str(form.intro, 500),
    outro: str(form.outro, 300),
    unit: Math.round(Number(form.unit)),
    difficulty: ["easy", "medium", "hard"].includes(form.difficulty) ? form.difficulty : "medium",
    status: form.status,
    turns,
  };
  const r = await call<{ id: string; created: boolean; lines: number }>("gz_admin_save_dialogue", { p });
  if (r.ok) refresh();
  return r;
}

export async function loadDialogue(id: string): Promise<AdminResult<DialogueForm>> {
  if (!DIALOGUE_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const r = await call<DialogueForm & { statuses: QStatus[] }>("gz_admin_dialogue", { p_id: id });
  if (!r.ok) return r;
  const d = r.data;
  const status: QStatus = d.statuses?.length === 1 ? d.statuses[0] : "draft";
  return {
    ok: true,
    data: {
      ...d,
      status,
      turns: (d.turns ?? []).map((t) => ({ ...t, options: t.options ?? [], correct: t.correct ?? 0, explanation: t.explanation ?? "" })),
    },
  };
}

export async function deleteDialogue(id: string): Promise<AdminResult> {
  if (!DIALOGUE_RE.test(id)) return { ok: false, error: adminMessage("not_found") };
  const r = await call<null>("gz_admin_delete_dialogue", { p_id: id });
  if (!r.ok) return r;
  refresh();
  return { ok: true, data: undefined };
}
