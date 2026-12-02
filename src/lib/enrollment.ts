import "server-only";
import { createClient } from "./supabase/server";
import { isMissingSchema } from "./courses";
import { PAYMENT_METHODS, type PaymentMethod, type PricingOption } from "./pricing";

export type Payment = {
  id: string;
  user_id: string;
  subject_id: string;
  option_title: string;
  coupon_code: string | null;
  amount_cents: number;
  currency: string;
  method: PaymentMethod;
  phone: string;
  city: string;
  address: string;
  /** Cash on delivery, from setup file 17. */
  full_name?: string;
  bac_track?: string;
  reference: string;
  receipt_path: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string;
  created_at: string;
  decided_at: string | null;
};

/** Active pricing options of a course (all of them for admins), in order. Empty = free course. */
export async function getPricingOptions(subjectId: string, { activeOnly = true } = {}) {
  const supabase = await createClient();
  let q = supabase.from("pricing_options").select("*").eq("subject_id", subjectId).order("position").order("created_at");
  if (activeOnly) q = q.eq("is_active", true);
  const { data, error } = await q;
  if (error) return [];
  return (data ?? []) as PricingOption[];
}

/** Lowest active price per course, for the course cards. */
export async function getStartingPrices() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("pricing_options").select("subject_id, price_cents, compare_at_cents, currency").eq("is_active", true);
  const out = new Map<string, { price_cents: number; compare_at_cents: number | null; currency: string }>();
  if (error) return out;
  for (const o of data ?? []) {
    const cur = out.get(o.subject_id);
    if (!cur || o.price_cents < cur.price_cents) out.set(o.subject_id, o);
  }
  return out;
}

/** The signed-in student's enrollment state in a course. */
export async function getMyCourseStatus(subjectId: string, userId: string) {
  const supabase = await createClient();
  const [{ data: enrollment, error }, { data: payments }] = await Promise.all([
    supabase.from("enrollments").select("expires_at").eq("subject_id", subjectId).eq("user_id", userId).maybeSingle(),
    supabase
      .from("payments")
      .select("id, status, admin_note, amount_cents, currency, created_at, method")
      .eq("subject_id", subjectId)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1),
  ]);
  if (isMissingSchema(error)) return { enrolled: false, expiresAt: null, lastPayment: null, ready: false };
  const active = enrollment && (!enrollment.expires_at || new Date(enrollment.expires_at) > new Date());
  return {
    enrolled: Boolean(active),
    expiresAt: (enrollment?.expires_at as string | null) ?? null,
    expired: Boolean(enrollment && !active),
    lastPayment: (payments?.[0] ?? null) as Pick<Payment, "id" | "status" | "admin_note" | "amount_cents" | "currency" | "created_at" | "method"> | null,
    ready: true,
  };
}

/** Courses the signed-in student is enrolled in. */
export async function getMyEnrollments(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("enrollments").select("subject_id, expires_at").eq("user_id", userId);
  return new Set((data ?? []).filter((e) => !e.expires_at || new Date(e.expires_at) > new Date()).map((e) => e.subject_id as string));
}

export async function getPaymentSettings() {
  const supabase = await createClient();
  // cod_note comes with setup file 16; older databases fall back to the rest.
  const full = await supabase.from("payment_settings").select("bank_details, cashplus_details, cod_details, cod_note, methods").maybeSingle();
  const data: Record<string, unknown> | null = full.error
    ? (await supabase.from("payment_settings").select("bank_details, cashplus_details, cod_details, methods").maybeSingle()).data
    : full.data;
  const methods = ((data?.methods as string[] | null) ?? PAYMENT_METHODS).filter((m): m is PaymentMethod => (PAYMENT_METHODS as string[]).includes(m));
  return {
    bank: (data?.bank_details as string) ?? "",
    cashplus: (data?.cashplus_details as string) ?? "",
    cod: (data?.cod_details as string) ?? "",
    codNote: (data?.cod_note as string) ?? "",
    methods,
  };
}
