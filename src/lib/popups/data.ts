import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { PopupAudience, PopupFrequency, PopupTrigger } from "./shared";

export type AdminPopup = {
  id: string;
  name: string;
  title: string;
  body: string;
  image_path: string | null;
  button_label: string;
  button_url: string;
  coupon_code: string;
  video_url: string;
  video_vertical: boolean;
  pages: string[];
  locales: string[];
  trigger: PopupTrigger;
  delay_seconds: number;
  audience: PopupAudience;
  frequency: PopupFrequency;
  starts_on: string | null;
  ends_on: string | null;
  is_active: boolean;
  views: number;
  clicks: number;
  version: number;
};

/** Admin > Popups: every popup, or null when setup 36 hasn't been run. */
export async function getAdminPopups(): Promise<AdminPopup[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_popups")
    .select("id, name, title, body, image_path, button_label, button_url, coupon_code, video_url, video_vertical, pages, locales, trigger, delay_seconds, audience, frequency, starts_on, ends_on, is_active, views, clicks, version")
    .order("sort_order")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return null;
  return (data ?? []) as AdminPopup[];
}

/** On / off / scheduled / ended, today (Morocco = GMT). */
export function popupStatus(p: Pick<AdminPopup, "is_active" | "starts_on" | "ends_on">): "on" | "off" | "scheduled" | "ended" {
  if (!p.is_active) return "off";
  const today = new Date().toISOString().slice(0, 10);
  if (p.ends_on && p.ends_on < today) return "ended";
  if (p.starts_on && p.starts_on > today) return "scheduled";
  return "on";
}
