import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { METHOD_LOGO, discounted, formatMoney, type PaymentMethod, type PricingOption } from "@/lib/pricing";

type Deal = { code: string; percent: number } | null;

const CHECK = "M5 12.5 10 17l9-10";

/**
 * The paid course's offer, folded behind a small "discover the offer" bar: a bold navy card with the final price after the
 * teacher's coupon, what's included and a big Enroll button; or the student's
 * payment state.
 */
export function EnrollBox({
  locale,
  subjectId,
  options,
  deals,
  included,
  methods,
  status,
  dict,
}: {
  locale: string;
  subjectId: string;
  options: PricingOption[];
  /** Coupon found in each option's offer text (by option id). */
  deals: Record<string, Deal>;
  included: string[];
  methods: PaymentMethod[];
  status: { expired?: boolean; lastPayment: { status: string; admin_note: string; method?: string } | null };
  dict: Dictionary;
}) {
  const t = dict.enroll;
  const pending = status.lastPayment?.status === "pending";

  if (pending)
    return (
      <section className="enroll-box mx-auto max-w-6xl px-4 pt-8 sm:px-6" aria-labelledby="enroll-title">
        <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
          <h2 id="enroll-title" className="font-display text-2xl font-semibold text-navy-900">
            {t.title}
          </h2>
          <p className="enroll-pending mt-3 rounded-xl bg-gold-100 px-4 py-3 font-medium text-navy-900">{status.lastPayment?.method === "cod" ? t.pendingCod : t.pending}</p>
        </div>
      </section>
    );

  const single = options.length === 1;

  return (
    <section className="enroll-box mx-auto max-w-6xl px-4 pt-8 sm:px-6" aria-labelledby="enroll-title">
      <details className="enroll-toggle group" open={status.expired || status.lastPayment?.status === "rejected" || undefined}>
        <summary className="offer-summary relative flex cursor-pointer list-none items-center gap-3 overflow-hidden rounded-2xl bg-navy-900 bg-[radial-gradient(circle_at_95%_0%,color-mix(in_oklab,var(--color-crimson-600)_55%,transparent),transparent_45%)] px-4 py-3 text-white shadow-card ring-2 ring-gold-400/60 transition hover:bg-navy-800 sm:px-5 [&::-webkit-details-marker]:hidden">
          {/* light sweeping across the bar */}
          <span className="offer-shine pointer-events-none absolute inset-y-0 -start-1/3 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent" aria-hidden />
          <span className="offer-pulse relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold-400 text-lg text-navy-950" aria-hidden>
            🚀
          </span>
          <span className="relative min-w-0 flex-1">
            <span className="block font-display text-base font-bold leading-snug sm:text-xl">{t.offerHook}</span>
            <span className="mt-0.5 block text-xs font-medium text-gold-300 sm:text-sm">{t.offerToggle}</span>
          </span>
          <span className="offer-bac relative inline-block shrink-0 rounded-full bg-crimson-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-md sm:px-3 sm:text-sm">{t.offerBac}</span>
          <svg viewBox="0 0 24 24" className="offer-chevron relative h-6 w-6 shrink-0 text-gold-300 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m6 9 6 6 6-6" />
          </svg>
        </summary>
        <div className="enroll-offer relative mt-3 overflow-hidden rounded-3xl bg-navy-900 text-white shadow-[0_24px_48px_-20px_rgba(10,20,60,0.55)] bg-[radial-gradient(circle_at_92%_8%,color-mix(in_oklab,var(--color-crimson-600)_70%,transparent)_0,transparent_42%),radial-gradient(circle_at_0%_100%,var(--color-navy-700),transparent_55%)]">
          {/* gold edge along the top */}
          <div className="h-1.5 bg-gradient-to-r from-gold-400 via-gold-300 to-crimson-500" aria-hidden />
          <div className={`grid gap-6 p-5 sm:p-7 ${single ? "lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-center lg:gap-10" : ""}`}>
            <div className="min-w-0">
              <h2 id="enroll-title" className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                {t.title}
              </h2>
              {single && <OptionText option={options[0]} />}
              {status.expired && <p className="mt-4 rounded-xl bg-white/10 px-4 py-3 text-sm ring-1 ring-white/20">{t.expired}</p>}
              {status.lastPayment?.status === "rejected" && (
                <p className="enroll-rejected mt-4 rounded-xl bg-crimson-600/25 px-4 py-3 text-sm ring-1 ring-crimson-500/50">
                  {t.rejected}
                  {status.lastPayment.admin_note && (
                    <span className="mt-1 block font-medium" dir="auto">
                      “{status.lastPayment.admin_note}”
                    </span>
                  )}
                </p>
              )}
              {included.length > 0 && (
                <ul className="enroll-included mt-5 grid gap-2 text-sm sm:grid-cols-2">
                  {included.map((x) => (
                    <li key={x} className="flex items-center gap-2.5">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold-400 text-navy-950" aria-hidden>
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                          <path d={CHECK} />
                        </svg>
                      </span>
                      <span className="font-medium text-white/90">{x}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <ul className={`grid gap-4 ${single ? "" : "md:grid-cols-2"}`}>
              {options.map((o) => (
                <li key={o.id}>
                  {!single && (
                    <div className="mb-2">
                      <OptionText option={o} compact />
                    </div>
                  )}
                  <PriceCard option={o} deal={deals[o.id] ?? null} methods={methods} locale={locale} subjectId={subjectId} dict={dict} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </section>
  );
}

function OptionText({ option, compact = false }: { option: PricingOption; compact?: boolean }) {
  return (
    <>
      <p className={`option-title font-display font-semibold text-gold-300 ${compact ? "text-xl" : "mt-2 text-2xl"}`} dir="auto">
        {option.title}
      </p>
      {option.description && (
        <p className={`option-note text-white/85 ${compact ? "mt-1 text-sm" : "mt-2 text-base"}`} dir="auto">
          {option.description}
        </p>
      )}
    </>
  );
}

function PriceCard({
  option: o,
  deal,
  methods,
  locale,
  subjectId,
  dict,
}: {
  option: PricingOption;
  deal: Deal;
  methods: PaymentMethod[];
  locale: string;
  subjectId: string;
  dict: Dictionary;
}) {
  const t = dict.enroll;
  const money = (c: number) => formatMoney(c, o.currency, locale);
  const final = discounted(o.price_cents, deal?.percent ?? null);
  // What it would cost without the offer: the normal price when a coupon applies, else the crossed-out price.
  const before = deal ? o.price_cents : o.compare_at_cents && o.compare_at_cents > o.price_cents ? o.compare_at_cents : null;
  const pct = before ? Math.round(((before - final) / before) * 100) : 0;
  const href = `/${locale}/courses/${subjectId}/enroll?option=${o.id}${deal ? `&coupon=${encodeURIComponent(deal.code)}` : ""}`;
  const logos = methods.filter((m) => METHOD_LOGO[m]);

  return (
    <div className="pricing-card relative rounded-2xl bg-white p-5 text-ink shadow-xl ring-1 ring-black/5">
      {pct > 0 && (
        <span dir="ltr" className="save-badge absolute -top-3 end-4 rotate-3 rounded-full bg-crimson-600 px-3 py-1 text-sm font-extrabold text-white shadow-md">
          −{pct}%
        </span>
      )}
      {before && (
        <s className="old-price block text-lg font-semibold text-muted decoration-crimson-600 decoration-2" dir="ltr">
          {money(before)}
        </s>
      )}
      <p className="price font-display text-5xl font-bold leading-none text-navy-900" dir="ltr">
        {final === 0 ? t.free : money(final)}
      </p>
      {before && before > final && (
        <p className="you-save mt-2 text-sm font-semibold text-teal-700">{t.youSave.replace("{amount}", money(before - final))}</p>
      )}

      {deal && (
        <div className="coupon-ticket mt-4 flex items-center gap-3 rounded-xl border-2 border-dashed border-gold-400 bg-gold-100 px-3 py-2.5">
          <span className="text-xl" aria-hidden>
            🎟
          </span>
          <span className="min-w-0 text-sm leading-snug text-navy-900">
            <span className="block">
              {t.couponCode}{" "}
              <bdi className="font-mono font-bold tracking-wider" dir="ltr">
                {deal.code}
              </bdi>{" "}
              <span className="font-bold" dir="ltr">(−{deal.percent}%)</span>
            </span>
            <span className="block text-xs font-medium text-navy-800">{t.autoApplied}</span>
          </span>
        </div>
      )}

      <Link
        href={href}
        className="enroll-button mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-crimson-600 px-6 py-4 text-lg font-bold text-white shadow-[0_10px_24px_-8px_rgba(170,13,26,0.6)] transition hover:-translate-y-0.5 hover:bg-crimson-700"
      >
        {t.enrollNow}
        <span aria-hidden className="inline-block rtl:rotate-180">
          →
        </span>
      </Link>
      {o.access_days ? (
        <p className="mt-2 text-center text-xs text-muted">
          <bdi>{o.access_days}</bdi> {dict.pricing.days}
        </p>
      ) : null}

      {methods.length > 0 && (
        <div className="pay-with mt-4 border-t border-line pt-3">
          <p className="text-center text-xs text-muted">{t.payWith}</p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs font-semibold text-navy-900">
            {logos.map((m) => (
              <span key={m} className="inline-flex items-center gap-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element -- small static logo */}
                <img src={METHOD_LOGO[m]} alt="" width={18} height={18} className="h-[18px] w-[18px] rounded object-contain" />
                {t.methods[m]}
              </span>
            ))}
            {methods
              .filter((m) => !METHOD_LOGO[m])
              .map((m) => (
                <span key={m} className="inline-flex items-center gap-1.5">
                  {m === "cod" && <span aria-hidden>🚚</span>}
                  {t.methods[m]}
                </span>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
