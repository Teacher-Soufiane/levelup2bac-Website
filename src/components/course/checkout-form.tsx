"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { createClient } from "@/lib/supabase/client";
import { discounted, formatMoney, type PaymentMethod } from "@/lib/pricing";
import { checkCoupon, requestEnrollment } from "@/app/[locale]/courses/[subjectId]/enroll/actions";

type Labels = Dictionary["enroll"];
const MAX_RECEIPT = 10 * 1024 * 1024;
const field = "w-full rounded-xl border border-line bg-white px-4 py-2.5 text-ink outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-700/15";

/** Coupon, payment method, receipt or delivery address, then "send for approval". */
export function CheckoutForm({
  locale,
  userId,
  subjectId,
  option,
  methods,
  details,
  labels,
}: {
  locale: string;
  userId: string;
  subjectId: string;
  option: { id: string; price_cents: number; compare_at_cents: number | null; currency: string };
  methods: PaymentMethod[];
  details: Record<PaymentMethod, string>;
  labels: Labels;
}) {
  const router = useRouter();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; percent: number } | null>(null);
  const [couponError, setCouponError] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>(methods[0] ?? "bank");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<{ path: string; name: string } | null>(null);
  const [delivery, setDelivery] = useState({ phone: "", city: "", address: "" });
  const [busy, setBusy] = useState<"upload" | "send" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const total = discounted(option.price_cents, applied?.percent ?? null);
  const money = (c: number) => formatMoney(c, option.currency, locale);

  async function apply() {
    const code = coupon.trim();
    if (!code) return;
    const pct = await checkCoupon({ subjectId, code });
    setCouponError(pct === null);
    setApplied(pct === null ? null : { code: code.toUpperCase(), percent: pct });
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_RECEIPT) return setError(labels.tooBig);
    setError(null);
    setBusy("upload");
    const ext = (file.name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;
    const { error: err } = await createClient().storage.from("receipts").upload(path, file, { contentType: file.type, upsert: false });
    setBusy(null);
    if (err) return setError(labels.uploadFailed);
    setReceipt({ path, name: file.name });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy("send");
    const res = await requestEnrollment({
      optionId: option.id,
      coupon: applied?.code ?? "",
      method,
      reference,
      receipt: method === "cod" ? null : (receipt?.path ?? null),
      ...delivery,
    });
    if ("ok" in res) {
      router.push(`/${locale}/courses/${subjectId}?enroll=sent`);
      return;
    }
    setBusy(null);
    setError(res.error === "pending" ? labels.alreadyPending : res.error === "coupon" ? labels.couponBad : labels.error);
  }

  return (
    <form onSubmit={submit} className="checkout grid gap-6">
      <div className="rounded-2xl border border-line bg-white p-5">
        <label className="block text-sm font-semibold text-navy-900" htmlFor="coupon">
          {labels.coupon}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="coupon"
            value={coupon}
            onChange={(e) => setCoupon(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void apply();
              }
            }}
            dir="ltr"
            maxLength={30}
            className={`${field} min-w-0 flex-1 font-mono uppercase`}
          />
          <button type="button" onClick={apply} className="apply-coupon rounded-full px-4 text-sm font-semibold text-navy-800 ring-1 ring-line hover:bg-paper">
            {labels.apply}
          </button>
        </div>
        {applied && (
          <p className="coupon-ok mt-2 text-sm font-medium text-teal-700">
            {labels.couponOk} <bdi dir="ltr">{applied.code}</bdi> (−{applied.percent} %)
          </p>
        )}
        {couponError && <p className="coupon-bad mt-2 text-sm text-crimson-700">{labels.couponBad}</p>}
        <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
          <span className="font-semibold text-navy-900">{labels.total}</span>
          <span className="flex items-baseline gap-2">
            {(applied || option.compare_at_cents) && (
              <s className="text-sm text-muted" dir="ltr">
                {money(applied ? option.price_cents : option.compare_at_cents!)}
              </s>
            )}
            <span className="checkout-total font-display text-3xl font-semibold text-navy-900" dir="ltr">
              {total === 0 ? labels.free : money(total)}
            </span>
          </span>
        </div>
      </div>

      <fieldset className="rounded-2xl border border-line bg-white p-5">
        <legend className="px-1 text-sm font-semibold text-navy-900">{labels.method}</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {methods.map((m) => (
            <label
              key={m}
              className="flex cursor-pointer items-center gap-2 rounded-xl p-3 text-sm font-semibold text-navy-900 ring-1 ring-line has-[:checked]:bg-navy-50 has-[:checked]:ring-2 has-[:checked]:ring-navy-800"
            >
              <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="h-4 w-4 accent-navy-800" />
              {labels.methods[m]}
            </label>
          ))}
        </div>

        {method === "cod" ? (
          <div className="mt-4 grid gap-3">
            <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{labels.codHint}</p>
            {details.cod && (
              <p className="whitespace-pre-line rounded-xl bg-paper px-4 py-3 text-sm text-ink" dir="auto">
                {details.cod}
              </p>
            )}
            <label className="block text-sm font-medium text-navy-900">
              {labels.phone}
              <input name="phone" type="tel" required minLength={6} maxLength={40} dir="ltr" value={delivery.phone} onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })} className={`${field} mt-1`} />
            </label>
            <label className="block text-sm font-medium text-navy-900">
              {labels.city}
              <input name="city" required maxLength={80} dir="auto" value={delivery.city} onChange={(e) => setDelivery({ ...delivery, city: e.target.value })} className={`${field} mt-1`} />
            </label>
            <label className="block text-sm font-medium text-navy-900">
              {labels.address}
              <textarea name="address" required rows={2} maxLength={500} dir="auto" value={delivery.address} onChange={(e) => setDelivery({ ...delivery, address: e.target.value })} className={`${field} mt-1`} />
            </label>
          </div>
        ) : (
          <div className="mt-4 grid gap-3">
            {details[method] ? (
              <div className="rounded-xl bg-paper px-4 py-3 text-sm">
                <p className="font-medium text-navy-900">{labels.instructions}</p>
                <p className="payment-details mt-1 whitespace-pre-line text-ink" dir="auto">
                  {details[method]}
                </p>
              </div>
            ) : (
              <p className="rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{labels.noDetails}</p>
            )}
            <label className="block text-sm font-medium text-navy-900">
              {labels.reference}
              <input name="reference" maxLength={200} dir="auto" value={reference} onChange={(e) => setReference(e.target.value)} className={`${field} mt-1`} />
            </label>
            <div>
              <span className="block text-sm font-medium text-navy-900">{labels.receipt}</span>
              <input id="receipt-file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" onChange={upload} disabled={busy !== null} />
              <label
                htmlFor="receipt-file"
                className={`receipt-upload mt-1 inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy-800 px-4 py-2 text-sm font-semibold text-white hover:bg-navy-900 ${busy ? "pointer-events-none opacity-60" : ""}`}
              >
                {busy === "upload" ? labels.sending : receipt ? `✓ ${receipt.name}` : labels.receipt}
              </label>
              <p className="mt-1 text-xs text-muted">{labels.receiptHint}</p>
            </div>
          </div>
        )}
      </fieldset>

      {error && (
        <p role="alert" className="checkout-error rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
          {error}
        </p>
      )}
      <div>
        <button disabled={busy !== null} className="send-payment w-full rounded-full bg-crimson-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-crimson-700 disabled:opacity-60">
          {busy === "send" ? labels.sending : method === "cod" ? labels.codSubmit : labels.submit}
        </button>
        <p className="mt-2 text-center text-xs text-muted">{labels.afterSubmit}</p>
      </div>
    </form>
  );
}
