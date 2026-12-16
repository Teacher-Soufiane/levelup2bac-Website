import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale, locales } from "@/i18n/config";
import { getTourSettings } from "@/lib/tour/data";
import { DEFAULT_TOUR_TEXTS, TOUR_STEPS, tourStrings } from "@/lib/tour/strings";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { resetTourTexts, saveTour } from "./actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/tour">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: tourStrings(locale).adminTitle } : {};
}

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const label = "mb-1 block text-sm font-medium text-navy-900";
const check = "h-4 w-4 accent-navy-800";

export default async function AdminTourPage({ params }: PageProps<"/[locale]/admin/tour">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = tourStrings(locale);
  const tour = await getTourSettings();
  // The current language first.
  const langs = [locale, ...locales.filter((l) => l !== locale)];

  return (
    <div className="admin-tour-page space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-navy-900">{t.adminTitle}</h1>
        <p className="mt-1 max-w-3xl text-muted">{t.adminLead}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <a href={`/${locale}/dashboard?tour=1`} target="_blank" rel="noopener" className={ghostBtn}>
          ▶ {t.preview}
        </a>
      </div>

      {!tour.ready ? (
        <p role="alert" className="rounded-[var(--radius-card)] border border-gold-400 bg-gold-100 px-5 py-4 text-navy-900">
          ⚠ {t.setupNeeded}
        </p>
      ) : (
        <ActionForm action={saveTour} savedLabel={t.saved} className={`${card} grid gap-5 p-5 sm:p-6`}>
          <input type="hidden" name="locale" value={locale} />
          <label className="flex items-center gap-2 font-semibold text-navy-900">
            <input type="checkbox" name="is_active" defaultChecked={tour.isActive} className={check} />
            {t.active}
          </label>

          <label className="block">
            <span className={label}>{t.coupon}</span>
            <input name="coupon_code" maxLength={40} defaultValue={tour.coupon} placeholder="BAC2027" dir="ltr" className={`${inputClass} font-mono uppercase sm:w-60`} />
            <span className="mt-1 block text-xs text-muted">{t.couponHint}</span>
          </label>

          {langs.map((l, i) => {
            const saved = tour.saved[l];
            const base = DEFAULT_TOUR_TEXTS[l];
            const d = l === "ar" ? "rtl" : "ltr";
            return (
              <details key={l} open={i === 0} className="rounded-2xl border border-line">
                <summary className="cursor-pointer px-4 py-3 font-semibold text-navy-900">{t.languageNames[l]}</summary>
                <div className="grid gap-4 border-t border-line p-4">
                  <label className="block">
                    <span className={label}>{t.heading}</span>
                    <input name={`${l}.heading`} maxLength={160} defaultValue={saved.heading || base.heading} dir={d} className={inputClass} />
                  </label>
                  {TOUR_STEPS.map((k) => (
                    <fieldset key={k} className="grid gap-2 rounded-xl bg-paper p-3">
                      <legend className="px-1 text-sm font-semibold text-crimson-600">{t.stepNames[k]}</legend>
                      <label className="block">
                        <span className="sr-only">{t.stepTitle}</span>
                        <input
                          name={`${l}.${k}.title`}
                          maxLength={120}
                          defaultValue={saved.steps[k].title || base.steps[k].title}
                          aria-label={`${t.stepNames[k]} · ${t.stepTitle}`}
                          dir={d}
                          className={`${inputClass} font-semibold`}
                        />
                      </label>
                      <label className="block">
                        <span className="sr-only">{t.stepBody}</span>
                        <textarea
                          name={`${l}.${k}.body`}
                          maxLength={600}
                          rows={2}
                          defaultValue={saved.steps[k].body || base.steps[k].body}
                          aria-label={`${t.stepNames[k]} · ${t.stepBody}`}
                          dir={d}
                          className={inputClass}
                        />
                      </label>
                    </fieldset>
                  ))}
                </div>
              </details>
            );
          })}

          <label className="flex items-start gap-2 text-sm text-navy-900">
            <input type="checkbox" name="show_again" className={`${check} mt-0.5`} />
            <span>
              {t.showAgain}
              <span className="block text-xs text-muted">{t.showAgainHint}</span>
            </span>
          </label>

          <div>
            <button className={primaryBtn}>{t.save}</button>
          </div>
        </ActionForm>
      )}

      {tour.ready && (
        <form action={resetTourTexts}>
          <input type="hidden" name="locale" value={locale} />
          <ConfirmButton message={`${t.reset}?`} className={dangerBtn}>
            ↺ {t.reset}
          </ConfirmButton>
        </form>
      )}
    </div>
  );
}
