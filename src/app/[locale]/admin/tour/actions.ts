"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { defaultLocale, isLocale, locales, type Locale } from "@/i18n/config";
import { getCurrentProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_TOUR_TEXTS, TOUR_STEPS, tourStrings } from "@/lib/tour/strings";
import type { AdminFormState } from "../actions";

/** Admin > Welcome tour: texts, coupon, on/off. Row-level security re-checks the admin role. */

function str(formData: FormData, name: string, max: number) {
  const v = formData.get(name);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

async function admin(formData: FormData) {
  const v = formData.get("locale");
  const locale: Locale = typeof v === "string" && isLocale(v) ? v : defaultLocale;
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== "admin") redirect(`/${locale}/login`);
  return { supabase: await createClient(), t: tourStrings(locale) };
}

function done() {
  revalidatePath("/[locale]/admin/tour", "page");
  revalidatePath("/[locale]/dashboard", "page");
}

export async function saveTour(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const { supabase, t } = await admin(formData);
  // A text left as the built-in one is saved empty, so it follows the site's text.
  const keep = (value: string, builtIn: string) => (value === builtIn ? "" : value);
  const texts = Object.fromEntries(
    locales.map((l) => [
      l,
      {
        heading: keep(str(formData, `${l}.heading`, 160), DEFAULT_TOUR_TEXTS[l].heading),
        steps: Object.fromEntries(
          TOUR_STEPS.map((k) => [
            k,
            {
              title: keep(str(formData, `${l}.${k}.title`, 120), DEFAULT_TOUR_TEXTS[l].steps[k].title),
              body: keep(str(formData, `${l}.${k}.body`, 600), DEFAULT_TOUR_TEXTS[l].steps[k].body),
            },
          ]),
        ),
      },
    ]),
  );
  const coupon = str(formData, "coupon_code", 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const { data: current, error: readError } = await supabase.from("welcome_tour").select("version").eq("id", 1).maybeSingle();
  if (readError || !current) return { error: t.setupNeeded };
  const { error } = await supabase
    .from("welcome_tour")
    .update({
      is_active: formData.get("is_active") === "on",
      coupon_code: coupon,
      texts,
      version: formData.get("show_again") === "on" ? (current.version ?? 1) + 1 : current.version,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
  if (error) return { error: error.message };
  done();
  return { saved: true };
}

export async function resetTourTexts(formData: FormData) {
  const { supabase } = await admin(formData);
  await supabase.from("welcome_tour").update({ texts: {}, updated_at: new Date().toISOString() }).eq("id", 1);
  done();
}
