import "server-only";
import { createClient } from "@/lib/supabase/server";
import { isMissingSchema } from "@/lib/courses";
import { locales, type Locale } from "@/i18n/config";
import { DEFAULT_TOUR_TEXTS, TOUR_STEPS, type TourTexts } from "./strings";

export type TourSettings = {
  /** False when setup 37 hasn't been run (the tour still shows, with the built-in texts). */
  ready: boolean;
  isActive: boolean;
  version: number;
  coupon: string;
  /** Texts saved by the teacher, per language (empty = built-in text). */
  saved: Record<Locale, TourTexts>;
};

function text(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** Reads what the teacher saved; anything missing or of the wrong shape becomes "". */
function parseTexts(raw: unknown): Record<Locale, TourTexts> {
  const out = {} as Record<Locale, TourTexts>;
  const root = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  for (const l of locales) {
    const lang = root[l] && typeof root[l] === "object" ? (root[l] as Record<string, unknown>) : {};
    const steps = lang.steps && typeof lang.steps === "object" ? (lang.steps as Record<string, unknown>) : {};
    out[l] = {
      heading: text(lang.heading, 160),
      steps: Object.fromEntries(
        TOUR_STEPS.map((k) => {
          const s = steps[k] && typeof steps[k] === "object" ? (steps[k] as Record<string, unknown>) : {};
          return [k, { title: text(s.title, 120), body: text(s.body, 600) }];
        }),
      ) as TourTexts["steps"],
    };
  }
  return out;
}

export async function getTourSettings(): Promise<TourSettings> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("welcome_tour").select("is_active, version, coupon_code, texts").eq("id", 1).maybeSingle();
  if (error || !data) {
    return { ready: !isMissingSchema(error), isActive: true, version: 1, coupon: "BAC2027", saved: parseTexts({}) };
  }
  return {
    ready: true,
    isActive: data.is_active !== false,
    version: typeof data.version === "number" ? data.version : 1,
    coupon: typeof data.coupon_code === "string" ? data.coupon_code : "",
    saved: parseTexts(data.texts),
  };
}

/** The texts the student sees in this language: the teacher's, or the built-in one where empty. */
export function tourTextsFor(settings: TourSettings, locale: Locale): TourTexts {
  const saved = settings.saved[locale];
  const base = DEFAULT_TOUR_TEXTS[locale];
  const code = settings.coupon;
  const fill = (s: string) => (code ? s.replaceAll("{code}", code) : s.replaceAll(" {code}", "").replaceAll("{code}", ""));
  return {
    heading: saved.heading || base.heading,
    steps: Object.fromEntries(
      TOUR_STEPS.map((k) => [k, { title: saved.steps[k].title || base.steps[k].title, body: fill(saved.steps[k].body || base.steps[k].body) }]),
    ) as TourTexts["steps"],
  };
}
