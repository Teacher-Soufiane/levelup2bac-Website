"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { popupStrings } from "@/lib/popups/strings";
import { bunnyLibraryId } from "@/lib/video/bunny";
import { cleanPopupLink, cleanPopupVideo, POPUP_AUDIENCES, POPUP_FREQUENCIES, POPUP_PAGES, POPUP_TRIGGERS } from "@/lib/popups/shared";
import type { AdminFormState } from "../actions";

/** Admin > Popups: add, edit, turn on/off, delete. Row-level security re-checks the admin role. */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function str(formData: FormData, name: string, max = 2000) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function pick<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

async function admin(formData: FormData) {
  const v = formData.get("locale");
  const locale: Locale = typeof v === "string" && isLocale(v) ? v : defaultLocale;
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") redirect(`/${locale}/login`);
  return { supabase: await createClient(), t: popupStrings(locale) };
}

function done() {
  revalidatePath("/[locale]/admin/popups", "page");
}

export async function savePopup(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  const id = str(formData, "id", 60);
  const title = str(formData, "title", 200);
  const body = str(formData, "body", 2000);
  const imagePath = str(formData, "image_path", 300).replace(/[^a-zA-Z0-9/_.-]/g, "") || null;
  const videoUrl = cleanPopupVideo(str(formData, "video", 1000), bunnyLibraryId);
  if (videoUrl === null) return { error: t.errorVideo };
  if (!title && !body && !imagePath && !videoUrl) return { error: t.errorEmpty };
  const buttonUrl = cleanPopupLink(str(formData, "button_url", 1000));
  if (buttonUrl === null) return { error: t.errorLink };
  const pages = formData.getAll("pages").filter((p): p is string => typeof p === "string" && (POPUP_PAGES as readonly string[]).includes(p));
  if (pages.length === 0) return { error: t.errorPages };
  const langs = formData.getAll("locales").filter((l): l is string => typeof l === "string" && (locales as readonly string[]).includes(l));
  if (langs.length === 0) return { error: t.errorLanguages };
  const startsOn = str(formData, "starts_on", 10);
  const endsOn = str(formData, "ends_on", 10);
  const s = DATE_RE.test(startsOn) ? startsOn : null;
  const e = DATE_RE.test(endsOn) ? endsOn : null;
  if (s && e && e < s) return { error: t.errorDates };
  const row = {
    name: str(formData, "name", 120),
    title,
    body,
    image_path: imagePath,
    button_label: str(formData, "button_label", 80),
    button_url: buttonUrl,
    coupon_code: str(formData, "coupon_code", 40).toUpperCase().replace(/\s+/g, ""),
    video_url: videoUrl,
    video_vertical: formData.get("video_vertical") === "on",
    pages: pages.includes("all") ? ["all"] : pages,
    locales: langs,
    trigger: pick(str(formData, "trigger", 10), POPUP_TRIGGERS, "delay"),
    delay_seconds: Math.min(600, Math.max(0, parseInt(str(formData, "delay_seconds", 4), 10) || 0)),
    audience: pick(str(formData, "audience", 20), POPUP_AUDIENCES, "everyone"),
    frequency: pick(str(formData, "frequency", 10), POPUP_FREQUENCIES, "once"),
    starts_on: s,
    ends_on: e,
    is_active: formData.get("is_active") === "on",
    updated_at: new Date().toISOString(),
  };
  let error;
  if (UUID_RE.test(id)) {
    // A new version: "once per device" shows the edited popup again.
    const { data: old } = await supabase.from("site_popups").select("version").eq("id", id).maybeSingle();
    ({ error } = await supabase
      .from("site_popups")
      .update({ ...row, version: (Number(old?.version) || 1) + 1 })
      .eq("id", id));
  } else {
    ({ error } = await supabase.from("site_popups").insert(row));
  }
  if (error) return { error: t.error };
  done();
  return { saved: true };
}

export async function togglePopup(formData: FormData) {
  const { supabase } = await admin(formData);
  const id = str(formData, "id", 60);
  if (!UUID_RE.test(id)) return;
  await supabase.from("site_popups").update({ is_active: formData.get("on") === "1", updated_at: new Date().toISOString() }).eq("id", id);
  done();
}

export async function deletePopup(formData: FormData) {
  const { supabase } = await admin(formData);
  const id = str(formData, "id", 60);
  if (!UUID_RE.test(id)) return;
  await supabase.from("site_popups").delete().eq("id", id);
  done();
}
