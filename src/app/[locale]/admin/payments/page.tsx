import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createClient } from "@/lib/supabase/server";
import { getPaymentSettings, type Payment } from "@/lib/enrollment";
import { METHOD_LOGO, formatMoney } from "@/lib/pricing";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { inputClass, primaryBtn } from "@/components/admin/controls";
import { addCoupon, decidePayment, deleteCoupon, savePaymentSettings, setCouponActive } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/payments">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).payments.title } : {};
}

type Row = Payment & { profiles: { full_name: string; email: string } | null; subjects: { title: string } | null };
type Coupon = { id: string; code: string; percent_off: number; subject_id: string | null; max_uses: number | null; used_count: number; expires_at: string | null; is_active: boolean };

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const label = "mb-1 block text-xs font-semibold text-navy-900";

export default async function PaymentsPage({ params }: PageProps<"/[locale]/admin/payments">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.payments;
  const supabase = await createClient();
  const select = "*, profiles(full_name, email), subjects(title)";
  const [{ data: pendingRows }, { data: historyRows }, { data: couponRows }, { data: courses }, settings] = await Promise.all([
    supabase.from("payments").select(select).eq("status", "pending").order("created_at"),
    supabase.from("payments").select(select).neq("status", "pending").order("decided_at", { ascending: false }).limit(30),
    supabase.from("coupons").select("*").order("created_at", { ascending: false }),
    supabase.from("subjects").select("id, title").order("position"),
    getPaymentSettings(),
  ]);
  const pending = (pendingRows ?? []) as Row[];
  const history = (historyRows ?? []) as Row[];
  const coupons = (couponRows ?? []) as Coupon[];
  const courseTitle = new Map((courses ?? []).map((c) => [c.id as string, c.title as string]));
  const receipts = new Map<string, string>();
  await Promise.all(
    pending
      .filter((p) => p.receipt_path)
      .map(async (p) => {
        const { data } = await supabase.storage.from("receipts").createSignedUrl(p.receipt_path!, 60 * 30);
        if (data?.signedUrl) receipts.set(p.id, data.signedUrl);
      }),
  );
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const day = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "medium" });
  const methodName = (m: string) => ({ cod: t.cod, cashplus: t.cashplus, cih: t.cih, attijari: t.attijari })[m] ?? t.bank;

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-1 max-w-2xl text-muted">{t.lead}</p>

      {/* Waiting for approval */}
      <section id="pending" className="mt-8 scroll-mt-24">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-navy-900">
          {t.pending}
          {pending.length > 0 && <span className="rounded-full bg-crimson-600 px-2.5 py-0.5 text-sm text-white">{pending.length}</span>}
        </h2>
        {pending.length === 0 ? (
          <p className="mt-3 rounded-[var(--radius-card)] border border-dashed border-line bg-white px-5 py-8 text-center text-muted">{t.pendingEmpty}</p>
        ) : (
          <ul className="mt-4 grid gap-4 lg:grid-cols-2">
            {pending.map((p) => (
              <li key={p.id} data-payment={p.id} className={`pending-payment ${card} p-5`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy-900">{p.profiles?.full_name || p.profiles?.email}</p>
                    <p className="text-sm text-muted">
                      <bdi dir="ltr">{p.profiles?.email}</bdi>
                    </p>
                  </div>
                  <p className="text-end">
                    <span className="payment-amount block font-display text-2xl font-semibold text-navy-900" dir="ltr">
                      {formatMoney(p.amount_cents, p.currency, locale)}
                    </span>
                    {p.coupon_code && (
                      <span className="text-xs text-teal-700">
                        {t.coupon} <bdi dir="ltr">{p.coupon_code}</bdi>
                      </span>
                    )}
                  </p>
                </div>
                <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-muted">{t.course}</dt>
                  <dd className="text-navy-900" dir="auto">
                    {p.subjects?.title} · {p.option_title}
                  </dd>
                  <dt className="text-muted">{t.method}</dt>
                  <dd className="font-medium text-navy-900">{methodName(p.method)}</dd>
                  {(p.method === "cod" || p.full_name || p.phone) && (
                    <>
                      <dt className="text-muted">{p.method === "cod" ? t.delivery : t.studentInfo}</dt>
                      <dd className="payment-delivery whitespace-pre-line text-navy-900" dir="auto">
                        {p.full_name && (
                          <>
                            <span className="font-semibold">{p.full_name}</span>
                            {"\n"}
                          </>
                        )}
                        <bdi dir="ltr">{p.phone}</bdi>
                        {"\n"}
                        {/* New orders type city and neighbourhood in one box: don't show the city twice. */}
                        {p.city && !p.address.includes(p.city) && (
                          <>
                            {p.city}
                            {"\n"}
                          </>
                        )}
                        {p.address}
                      </dd>
                      {p.bac_track && (
                        <>
                          <dt className="text-muted">{t.track}</dt>
                          <dd className="payment-track text-navy-900" dir="auto">
                            {p.bac_track}
                          </dd>
                        </>
                      )}
                    </>
                  )}
                  {p.method !== "cod" && (
                    <>
                      <dt className="text-muted">{t.reference}</dt>
                      <dd className="text-navy-900" dir="auto">
                        {p.reference || "—"}
                      </dd>
                      <dt className="text-muted">{t.receipt}</dt>
                      <dd>
                        {receipts.get(p.id) ? (
                          <a href={receipts.get(p.id)} target="_blank" rel="noopener noreferrer" className="view-receipt font-semibold text-navy-800 underline">
                            {t.viewReceipt}
                          </a>
                        ) : (
                          <span className="text-muted">{t.noReceipt}</span>
                        )}
                      </dd>
                    </>
                  )}
                  <dt className="text-muted">{t.sent}</dt>
                  <dd className="text-navy-900">{date.format(new Date(p.created_at))}</dd>
                </dl>
                <form action={decidePayment} className="mt-4 grid gap-2">
                  <input type="hidden" name="locale" value={locale} />
                  <input type="hidden" name="id" value={p.id} />
                  <input name="note" maxLength={500} placeholder={t.note} aria-label={t.note} className={`${inputClass} text-sm`} dir="auto" />
                  <div className="flex flex-wrap gap-2">
                    <button name="decision" value="approve" className="approve-payment rounded-full bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800">
                      {p.method === "cod" ? t.collected : t.approve}
                    </button>
                    <button name="decision" value="reject" className="reject-payment rounded-full px-5 py-2 text-sm font-semibold text-crimson-700 ring-1 ring-crimson-600/30 hover:bg-crimson-50">
                      {t.reject}
                    </button>
                  </div>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Payment details shown to students */}
      <section id="settings" className={`mt-10 scroll-mt-24 ${card}`}>
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold text-navy-900">{t.details}</h2>
          <p className="text-sm text-muted">{t.detailsLead}</p>
        </div>
        <ActionForm action={savePaymentSettings} savedLabel={t.saved} className="grid gap-4 p-5">
          <input type="hidden" name="locale" value={locale} />
          {!settings.banks && <p className="banks-setup rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{t.banksSetup}</p>}
          <fieldset>
            <legend className={label}>{t.offered}</legend>
            <div className="flex flex-wrap gap-4">
              {settings.choices.map((m) => (
                <label key={m} className="flex items-center gap-2 text-sm font-medium text-navy-900">
                  <input type="checkbox" name={`method_${m}`} defaultChecked={settings.methods.includes(m)} className="h-4 w-4 accent-navy-800" />
                  {methodName(m)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className={`grid gap-4 ${settings.banks ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {settings.choices
              .filter((m) => m !== "cod")
              .map((m) => (
                <label key={m} className={`block details-${m}`}>
                  <span className={`${label} flex items-center gap-2`}>
                    {METHOD_LOGO[m] && (
                      // eslint-disable-next-line @next/next/no-img-element -- small static logo
                      <img src={METHOD_LOGO[m]} alt="" width={22} height={22} className="h-[22px] w-[22px] rounded object-contain" />
                    )}
                    {methodName(m)}
                  </span>
                  <textarea
                    name={m}
                    rows={5}
                    maxLength={2000}
                    defaultValue={settings.details[m]}
                    className={`${inputClass} text-sm`}
                    dir="auto"
                    placeholder={m === "cashplus" ? undefined : t.bankPlaceholder}
                  />
                </label>
              ))}
            <label className="block">
              <span className={label}>{t.cod}</span>
              <textarea name="cod" rows={5} maxLength={2000} defaultValue={settings.cod} placeholder={t.codDetails} className={`${inputClass} text-sm`} dir="auto" />
            </label>
            <label className="block md:col-span-full">
              <span className={label}>{t.codNote}</span>
              <span className="mb-1.5 block text-xs text-muted">{t.codNoteLead}</span>
              <textarea name="cod_note" rows={3} maxLength={1000} defaultValue={settings.codNote} placeholder={dict.enroll.codHint} className={`${inputClass} cod-note-input bg-gold-100/60 text-sm`} dir="auto" />
            </label>
          </div>
          <div>
            <button className={`${primaryBtn} save-payment-settings`}>{t.save}</button>
          </div>
        </ActionForm>
      </section>

      {/* Coupons */}
      <section id="coupons" className={`mt-10 scroll-mt-24 ${card}`}>
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold text-navy-900">{t.coupons}</h2>
          <p className="text-sm text-muted">{t.couponsLead}</p>
        </div>
        <div className="p-5">
          <ActionForm action={addCoupon} savedLabel={t.saved} resetOnSave className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.5fr_0.8fr_1fr_auto] lg:items-end">
            <input type="hidden" name="locale" value={locale} />
            <label className="block">
              <span className={label}>{t.code}</span>
              <input name="code" required maxLength={30} placeholder="BAC2027" dir="ltr" className={`${inputClass} font-mono uppercase`} />
            </label>
            <label className="block">
              <span className={label}>{t.percent}</span>
              <input name="percent_off" type="number" required min={1} max={100} defaultValue={50} dir="ltr" className={inputClass} />
            </label>
            <label className="block">
              <span className={label}>{t.course}</span>
              <select name="subject_id" className={inputClass}>
                <option value="">{t.allCourses}</option>
                {(courses ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={label}>{t.maxUses}</span>
              <input name="max_uses" type="number" min={1} placeholder="∞" dir="ltr" className={inputClass} />
            </label>
            <label className="block">
              <span className={label}>{t.expires}</span>
              <input name="expires_at" type="date" dir="ltr" className={inputClass} />
            </label>
            <button className={`${primaryBtn} add-coupon`}>{t.add}</button>
          </ActionForm>
          {coupons.length === 0 ? (
            <p className="mt-4 text-sm text-muted">{t.couponsEmpty}</p>
          ) : (
            <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
              {coupons.map((c) => (
                <li key={c.id} data-coupon={c.code} className="coupon flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="rounded-lg bg-navy-50 px-2.5 py-1 font-mono font-bold text-navy-900" dir="ltr">
                    {c.code}
                  </span>
                  <span className="font-semibold text-teal-700" dir="ltr">
                    −{c.percent_off} %
                  </span>
                  <span className="min-w-0 flex-1 text-sm text-muted">
                    {c.subject_id ? courseTitle.get(c.subject_id) : t.allCourses} · <bdi>{c.used_count}</bdi>
                    {c.max_uses ? (
                      <>
                        /<bdi>{c.max_uses}</bdi>
                      </>
                    ) : null}{" "}
                    {t.used}
                    {c.expires_at ? ` · ${t.expires} ${day.format(new Date(c.expires_at))}` : ""}
                  </span>
                  <form action={setCouponActive}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="value" value={String(!c.is_active)} />
                    <button
                      title={c.is_active ? t.turnOff : t.turnOn}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${c.is_active ? "bg-teal-50 text-teal-800 ring-1 ring-teal-700/20" : "bg-paper-deep text-muted ring-1 ring-line"}`}
                    >
                      {c.is_active ? t.on : t.off}
                    </button>
                  </form>
                  <form action={deleteCoupon}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={t.confirmDelete} className="text-sm font-medium text-crimson-700 hover:underline">
                      {t.delete}
                    </ConfirmButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Recent decisions */}
      <section id="history" className="mt-10 scroll-mt-24">
        <h2 className="text-xl font-semibold text-navy-900">{t.history}</h2>
        {history.length === 0 ? (
          <p className="mt-3 text-sm text-muted">{t.historyEmpty}</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[40rem] text-sm">
              <thead className="bg-paper text-start text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-2 text-start font-semibold">{t.student}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t.course}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t.amount}</th>
                  <th className="px-4 py-2 text-start font-semibold">{t.method}</th>
                  <th className="px-4 py-2 text-start font-semibold" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.map((p) => (
                  <tr key={p.id} data-payment={p.id}>
                    <td className="px-4 py-2">{p.profiles?.full_name || p.profiles?.email}</td>
                    <td className="px-4 py-2" dir="auto">
                      {p.subjects?.title}
                    </td>
                    <td className="px-4 py-2" dir="ltr">
                      {formatMoney(p.amount_cents, p.currency, locale)}
                    </td>
                    <td className="px-4 py-2">{methodName(p.method)}</td>
                    <td className="px-4 py-2">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.status === "approved" ? "bg-teal-50 text-teal-800" : "bg-crimson-50 text-crimson-700"}`}>
                        {p.status === "approved" ? t.approved : t.rejected}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
