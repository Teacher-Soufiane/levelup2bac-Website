"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { createClient } from "@/lib/supabase/client";
import { METHOD_LOGO, discounted, formatMoney, type PaymentMethod } from "@/lib/pricing";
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
  summary,
  suggestedCoupon,
  initialCoupon,
  codNote,
  defaultName,
}: {
  locale: string;
  userId: string;
  subjectId: string;
  option: { id: string; price_cents: number; compare_at_cents: number | null; currency: string };
  methods: PaymentMethod[];
  details: Record<PaymentMethod, string>;
  labels: Labels;
  summary: React.ReactNode;
  suggestedCoupon?: string | null;
  /** A coupon already checked on the server, applied from the start. */
  initialCoupon?: { code: string; percent: number } | null;
  codNote?: string;
  defaultName?: string;
}) {
  const router = useRouter();
  const [coupon, setCoupon] = useState(initialCoupon?.code ?? "");
  const [applied, setApplied] = useState<{ code: string; percent: number } | null>(initialCoupon ?? null);
  const [couponError, setCouponError] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>(methods[0] ?? "bank");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState<{ path: string; name: string } | null>(null);
  const [delivery, setDelivery] = useState({ name: defaultName ?? "", phone: "", track: "", city: "", address: "" });
  const [busy, setBusy] = useState<"upload" | "send" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const total = discounted(option.price_cents, applied?.percent ?? null);
  const money = (c: number) => formatMoney(c, option.currency, locale);

  async function apply(code = coupon.trim()) {
    if (code !== coupon) setCoupon(code);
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

  // Who is paying: asked for every method, so a transfer receipt comes with the student's details.
  const studentFields = (
    <>
      <label className="block text-sm font-medium text-navy-900">
        {labels.fullName}
        <input name="full_name" required maxLength={120} dir="auto" autoComplete="name" value={delivery.name} onChange={(e) => setDelivery({ ...delivery, name: e.target.value })} className={`${field} mt-1`} />
      </label>
      <label className="block text-sm font-medium text-navy-900">
        {labels.phone}
        <input name="phone" type="tel" required minLength={6} maxLength={40} dir="ltr" value={delivery.phone} onChange={(e) => setDelivery({ ...delivery, phone: e.target.value })} className={`${field} mt-1`} />
      </label>
      <label className="block text-sm font-medium text-navy-900">
        {labels.track}
        <input name="bac_track" required maxLength={120} dir="auto" list="bac-tracks" placeholder={labels.trackPlaceholder} value={delivery.track} onChange={(e) => setDelivery({ ...delivery, track: e.target.value })} className={`${field} mt-1`} />
        <datalist id="bac-tracks">
          {labels.tracks.map((tr) => (
            <option key={tr} value={tr} />
          ))}
        </datalist>
      </label>
      <label className="block text-sm font-medium text-navy-900">
        {labels.city}
        <input name="city" required maxLength={80} dir="auto" value={delivery.city} onChange={(e) => setDelivery({ ...delivery, city: e.target.value })} className={`${field} mt-1`} />
      </label>
      <label className="block text-sm font-medium text-navy-900">
        {labels.address}
        <textarea name="address" required rows={2} maxLength={500} dir="auto" value={delivery.address} onChange={(e) => setDelivery({ ...delivery, address: e.target.value })} className={`${field} mt-1`} />
      </label>
    </>
  );

  // Savings are shown against the highest reference price (crossed-out price, else the normal price when a coupon applies).
  const before = option.compare_at_cents ?? (applied ? option.price_cents : null);
  const savedPct = before && before > total ? Math.round(((before - total) / before) * 100) : 0;
  const ICON: Record<PaymentMethod, string> = {
    cih: "",
    attijari: "",
    bank: "M3 10 12 4l9 6M5 10v8m4-8v8m6-8v8m4-8v8M3 20h18",
    cashplus: "M3 7h18v10H3zM3 10h18M7 14h4",
    cod: "M3 7h11v9H3zM14 10h4l3 3v3h-7M6.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm11 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  };
  const sub: Record<PaymentMethod, string> = { cih: labels.cihSub, attijari: labels.attijariSub, bank: labels.bankSub, cashplus: labels.cashplusSub, cod: labels.codSub };
  const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";

  const priceBox = (
    <div className="checkout-price mt-5 rounded-2xl bg-paper p-4">
      <div className="flex flex-wrap items-center gap-2">
        {before ? (
          <s className="text-base text-muted" dir="ltr">
            {money(before)}
          </s>
        ) : null}
        {savedPct > 0 && (
          <span className="save-badge rounded-full bg-crimson-600 px-2.5 py-0.5 text-xs font-bold text-white">{labels.save.replace("{p}", String(savedPct))}</span>
        )}
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-3">
        <span className="text-sm font-semibold text-navy-900">{labels.total}</span>
        <span className="checkout-total font-display text-4xl font-semibold text-navy-900" dir="ltr">
          {total === 0 ? labels.free : money(total)}
        </span>
      </div>

      <div className="mt-4 border-t border-dashed border-line pt-4">
        <label className="block text-sm font-semibold text-navy-900" htmlFor="coupon">
          {labels.haveCoupon}
        </label>
        {suggestedCoupon && !applied && (
          <button
            type="button"
            onClick={() => void apply(suggestedCoupon)}
            className="suggested-coupon mt-2 flex w-full items-center justify-between gap-3 rounded-xl border-2 border-dashed border-gold-400 bg-gold-100 px-3 py-2 text-start transition hover:bg-gold-300"
          >
            <span className="font-mono text-base font-bold tracking-wider text-navy-900" dir="ltr">
              {suggestedCoupon}
            </span>
            <span className="text-xs font-semibold text-navy-800">{labels.tapApply} →</span>
          </button>
        )}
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
          <button type="button" onClick={() => void apply()} className="apply-coupon rounded-full bg-white px-4 text-sm font-semibold text-navy-800 ring-1 ring-line hover:ring-navy-700">
            {labels.apply}
          </button>
        </div>
        {applied && (
          <p className="coupon-ok mt-2 text-sm font-medium text-teal-700">
            ✓ {labels.couponOk} <bdi dir="ltr">{applied.code}</bdi> (−{applied.percent} %)
          </p>
        )}
        {couponError && <p className="coupon-bad mt-2 text-sm text-crimson-700">{labels.couponBad}</p>}
      </div>
    </div>
  );

  const trust = [
    { text: labels.trustChecked, icon: "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3.5 9 2.5 2.5L16 9" },
    { text: labels.trustFast, icon: "M13 3 4 14h7l-1 7 9-11h-7l1-7Z" },
    { text: labels.trustPrivate, icon: "M6 11V8a6 6 0 0 1 12 0v3M5 11h14v10H5z" },
  ];

  return (
    <form onSubmit={submit} className="checkout grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
      <ol className="checkout-steps flex lg:col-span-2 items-center gap-2 text-xs font-semibold sm:text-sm">
        {[labels.step1, labels.step2, labels.step3].map((st, i) => (
          <li key={st} className="flex flex-1 items-center gap-2">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${i < 2 ? "bg-navy-800 text-white" : "bg-white text-muted ring-1 ring-line"}`}>{i + 1}</span>
            <span className={i < 2 ? "text-navy-900" : "text-muted"}>{st}</span>
            {i < 2 && <span className="h-px flex-1 bg-line" aria-hidden />}
          </li>
        ))}
      </ol>
      {/* Order summary: first on phones, a sticky column on the right on computers */}
      <aside className={`${card} checkout-summary overflow-hidden lg:sticky lg:top-6 lg:order-2`}>
        {summary}
        <div className="px-5 pb-5">
          {priceBox}
          <ul className="trust mt-5 space-y-2.5">
            {trust.map((tr) => (
              <li key={tr.text} className="flex items-start gap-2.5 text-sm text-ink">
                <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={tr.icon} />
                </svg>
                {tr.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className="grid gap-6 lg:order-1">

        <fieldset className={`${card} p-5`}>
          <legend className="sr-only">{labels.method}</legend>
          <h2 className="font-display text-2xl font-semibold text-navy-900">{labels.payTitle}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {methods.map((m) => (
              <label
                key={m}
                className={`pay-${m} relative grid cursor-pointer grid-cols-[2.5rem_1fr] items-center gap-x-3 gap-y-0.5 rounded-2xl sm:flex sm:flex-col sm:items-start sm:gap-2 border-2 p-4 transition ${
                  method === m ? "border-navy-800 bg-navy-50 shadow-sm" : "border-line bg-white hover:border-navy-700/40"
                }`}
              >
                <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />
                {METHOD_LOGO[m] ? (
                  <span className="row-span-2 flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-white ring-1 ring-line">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={METHOD_LOGO[m]} alt="" width={40} height={40} className="h-full w-full object-contain" />
                  </span>
                ) : (
                  <span className={`row-span-2 flex h-10 w-10 items-center justify-center rounded-xl ${method === m ? "bg-navy-800 text-white" : "bg-paper text-navy-800"}`}>
                    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d={ICON[m]} />
                    </svg>
                  </span>
                )}
                <span className="text-sm font-bold text-navy-900">{labels.methods[m]}</span>
                <span className="text-xs text-muted">{sub[m]}</span>
                {method === m && (
                  <span className="absolute end-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-navy-800 text-[11px] text-white" aria-hidden>
                    ✓
                  </span>
                )}
              </label>
            ))}
          </div>
        </fieldset>

        <section className={`${card} p-5`}>
          <h2 className="text-lg font-semibold text-navy-900">{method === "cod" ? labels.deliveryTitle : labels.detailsTitle}</h2>
          {method === "cod" ? (
            <div className="mt-3 grid gap-3">
              <p className="cod-note whitespace-pre-line rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900" dir="auto">
                {codNote || labels.codHint}
              </p>
              {details.cod && (
                <p className="whitespace-pre-line rounded-xl bg-paper px-4 py-3 text-sm text-ink" dir="auto">
                  {details.cod}
                </p>
              )}
              {studentFields}
            </div>
          ) : (
            <div className="mt-3 grid gap-4">
              {details[method] ? (
                <div className="rounded-2xl border-s-4 border-gold-400 bg-paper px-4 py-3 text-sm">
                  <p className="font-medium text-navy-900">
                    {labels.instructions}{" "}
                    <span className="font-display text-lg font-semibold" dir="ltr">
                      {total === 0 ? labels.free : money(total)}
                    </span>
                  </p>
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
                  className={`receipt-upload mt-1 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed px-4 py-5 text-center text-sm transition ${
                    receipt ? "border-teal-700/40 bg-teal-50 text-teal-800" : "border-line bg-paper text-navy-800 hover:border-navy-700/50"
                  } ${busy ? "pointer-events-none opacity-60" : ""}`}
                >
                  <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d={receipt ? "M5 12.5 10 17l9-10" : "M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"} />
                  </svg>
                  <span className="font-semibold">{busy === "upload" ? labels.sending : receipt ? receipt.name : labels.receipt}</span>
                  <span className="text-xs text-muted">{labels.receiptHint}</span>
                </label>
              </div>
              <h3 className="student-details-title mt-2 border-t border-line pt-4 text-base font-semibold text-navy-900">{labels.studentTitle}</h3>
              {studentFields}
            </div>
          )}
        </section>

        {error && (
          <p role="alert" className="checkout-error rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
            {error}
          </p>
        )}
        <div>
          <button
            disabled={busy !== null}
            className="send-payment flex w-full items-center justify-center gap-2 rounded-full bg-crimson-600 px-6 py-4 text-lg font-bold text-white shadow-[0_10px_24px_-8px_rgba(170,13,26,0.6)] transition hover:-translate-y-0.5 hover:bg-crimson-700 disabled:translate-y-0 disabled:opacity-60"
          >
            {busy === "send" ? labels.sending : method === "cod" ? labels.codSubmit : labels.submit}
            {busy !== "send" && (
              <span aria-hidden className="inline-block rtl:rotate-180">
                →
              </span>
            )}
          </button>
          <p className="mt-2 text-center text-xs text-muted">{labels.afterSubmit}</p>
        </div>
      </div>
    </form>
  );
}
