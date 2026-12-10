"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type RemoveDeviceResult = { ok: true } | { waitUntil: string } | { error: true };

/** A student removes one of their devices (once every 30 days, checked in the database). */
export async function removeMyDevice(id: string): Promise<RemoveDeviceResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("remove_my_device", { p_id: id });
  if (error) return { error: true };
  if (typeof data === "string" && data.startsWith("wait:")) return { waitUntil: data.slice(5) };
  revalidatePath("/[locale]/devices", "page");
  return { ok: true };
}
