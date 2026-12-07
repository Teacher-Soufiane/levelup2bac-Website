"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PAYMENT_METHODS, type PaymentMethod } from "@/lib/pricing";

/**
 * Student checkout. The database computes the amount (price and coupon) and
 * checks every rule; nothing typed here can change what is owed.
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Percent off for a coupon on this course, or null. */
export async function checkCoupon(input: { subjectId: string; code: string }) {
  if (!UUID_RE.test(input.subjectId)) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("check_coupon", { target_subject: input.subjectId, coupon: clip(input.code, 40) });
  return error || typeof data !== "number" ? null : data;
}

export type EnrollResult = { ok: true } | { error: "pending" | "coupon" | "delivery" | "generic" };

export async function requestEnrollment(input: {
  optionId: string;
  coupon: string;
  method: PaymentMethod;
  reference: string;
  receipt: string | null;
  phone: string;
  city: string;
  address: string;
  name: string;
  track: string;
}): Promise<EnrollResult> {
  if (!UUID_RE.test(input.optionId) || !PAYMENT_METHODS.includes(input.method)) return { error: "generic" };
  const supabase = await createClient();
  const cod = input.method === "cod";
  // Every method asks who is paying (name, phone, bac track, city, address).
  if (!clip(input.name, 120) || !clip(input.track, 120) || clip(input.phone, 40).length < 6 || !clip(input.address, 500))
    return { error: "delivery" };
  // One "address" box holds city and neighbourhood ("Casablanca, Maarif"); the city column keeps its first part.
  const city = clip(input.city, 80) || clip(input.address.split(/[,،\n]/)[0] ?? "", 80) || clip(input.address, 80);
  const base = {
    option_id: input.optionId,
    coupon: clip(input.coupon, 40),
    pay_method: input.method,
    pay_reference: clip(input.reference, 200),
    receipt: input.receipt ? clip(input.receipt, 300) : null,
    delivery_phone: clip(input.phone, 40),
    delivery_city: city,
  };
  let { error } = await supabase.rpc("request_enrollment", {
    ...base,
    delivery_address: clip(input.address, 500),
    delivery_name: clip(input.name, 120),
    bac_track: clip(input.track, 120),
  });
  // Before setup file 17 the function has no name/track arguments: keep
  // orders working by putting them at the top of the address.
  if (error?.code === "PGRST202") {
    const extra = cod ? `${clip(input.name, 120)} · ${clip(input.track, 120)}\n` : "";
    ({ error } = await supabase.rpc("request_enrollment", { ...base, delivery_address: clip(extra + input.address, 500) }));
  }
  if (error) {
    if (error.code === "23505") return { error: "pending" };
    if (error.message.includes("coupon")) return { error: "coupon" };
    if (error.message.includes("Delivery") || error.message.includes("Student details")) return { error: "delivery" };
    return { error: "generic" };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
