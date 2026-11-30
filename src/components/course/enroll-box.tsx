import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { formatMoney, type PricingOption } from "@/lib/pricing";

/** The paid course's pricing options with their Enroll buttons, or the student's payment state. */
export function EnrollBox({
  locale,
  subjectId,
  options,
  status,
  dict,
}: {
  locale: string;
  subjectId: string;
  options: PricingOption[];
  status: { expired?: boolean; lastPayment: { status: string; admin_note: string; method?: string } | null };
  dict: Dictionary;
}) {
  const t = dict.enroll;
  const pending = status.lastPayment?.status === "pending";
  return (
    <section className="enroll-box mx-auto max-w-6xl px-4 pt-8 sm:px-6" aria-labelledby="enroll-title">
      <div className="rounded-3xl border border-line bg-white p-5 shadow-card sm:p-6">
        <h2 id="enroll-title" className="font-display text-2xl font-semibold text-navy-900">
          {t.title}
        </h2>
        {pending ? (
          <p className="enroll-pending mt-3 rounded-xl bg-gold-100 px-4 py-3 font-medium text-navy-900">{status.lastPayment?.method === "cod" ? t.pendingCod : t.pending}</p>
        ) : (
          <>
            {status.expired && <p className="mt-3 rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{t.expired}</p>}
            {status.lastPayment?.status === "rejected" && (
              <p className="enroll-rejected mt-3 rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
                {t.rejected}
                {status.lastPayment.admin_note && (
                  <span className="mt-1 block font-medium" dir="auto">
                    “{status.lastPayment.admin_note}”
                  </span>
                )}
              </p>
            )}
            <ul className={`mt-4 grid gap-3 ${options.length > 1 ? "md:grid-cols-2" : ""}`}>
              {options.map((o) => (
                <li key={o.id} className="pricing-card flex flex-col rounded-2xl p-4 ring-1 ring-line">
                  <span className="font-semibold text-navy-900" dir="auto">
                    {o.title}
                  </span>
                  {o.description && (
                    <span className="mt-0.5 text-sm text-muted" dir="auto">
                      {o.description}
                    </span>
                  )}
                  <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="price font-display text-3xl font-semibold text-navy-900" dir="ltr">
                      {formatMoney(o.price_cents, o.currency, locale)}
                    </span>
                    {o.compare_at_cents && (
                      <s className="old-price text-muted" dir="ltr">
                        {formatMoney(o.compare_at_cents, o.currency, locale)}
                      </s>
                    )}
                    <Link
                      href={`/${locale}/courses/${subjectId}/enroll?option=${o.id}`}
                      className="enroll-button ms-auto rounded-full bg-crimson-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-crimson-700"
                    >
                      {t.button}
                    </Link>
                  </span>
                  {o.access_days && (
                    <span className="mt-2 text-xs text-muted">
                      <bdi>{o.access_days}</bdi> {dict.pricing.days}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
