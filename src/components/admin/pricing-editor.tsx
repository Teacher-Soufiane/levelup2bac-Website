import type { Dictionary } from "@/i18n/dictionaries/fr";
import { CURRENCIES, formatMoney, priceInput, type PricingOption } from "@/lib/pricing";
import { addPricingOption, deletePricingOption, enrollByEmail, setPricingActive, unenroll, updatePricingOption } from "@/app/[locale]/admin/actions";
import { ActionForm } from "./action-form";
import { ConfirmButton } from "./confirm-button";
import { inputClass, primaryBtn } from "./controls";

const label = "mb-1 block text-xs font-semibold text-navy-900";

function OptionFields({ option, t }: { option?: PricingOption; t: Dictionary["pricing"] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr]">
      <label className="block">
        <span className={label}>{t.name}</span>
        <input name="title" required maxLength={120} defaultValue={option?.title} placeholder={t.namePlaceholder} className={inputClass} dir="auto" />
      </label>
      <label className="block">
        <span className={label}>{t.price}</span>
        <input name="price" required inputMode="decimal" defaultValue={priceInput(option?.price_cents)} placeholder="41.80" dir="ltr" className={inputClass} />
      </label>
      <label className="block">
        <span className={label}>{t.oldPrice}</span>
        <input name="compare_at" inputMode="decimal" defaultValue={priceInput(option?.compare_at_cents)} placeholder="69" dir="ltr" className={inputClass} />
      </label>
      <label className="block">
        <span className={label}>{t.currency}</span>
        <select name="currency" defaultValue={option?.currency ?? "MAD"} className={inputClass}>
          {CURRENCIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className={label}>
          {t.access} ({t.accessDays})
        </span>
        <input name="access_days" type="number" min={1} max={3650} defaultValue={option?.access_days ?? ""} placeholder="∞" dir="ltr" className={inputClass} />
      </label>
      <label className="block sm:col-span-2 lg:col-span-5">
        <span className={label}>{t.description}</span>
        <input name="description" maxLength={500} defaultValue={option?.description} className={inputClass} dir="auto" />
      </label>
    </div>
  );
}

/** Pricing options of a course: add, edit, put on sale or hide, delete. */
export function PricingEditor({ locale, subjectId, options, dict }: { locale: string; subjectId: string; options: PricingOption[]; dict: Dictionary }) {
  const t = dict.pricing;
  const onSale = options.filter((o) => o.is_active).length;
  return (
    <div className="grid gap-4">
      {onSale === 0 && <p className="pricing-free rounded-xl bg-teal-50 px-4 py-3 text-sm text-teal-800">{t.free}</p>}
      {options.map((o) => (
        <div key={o.id} data-option={o.title} className={`pricing-option rounded-2xl border p-4 ${o.is_active ? "border-line bg-white" : "border-dashed border-line bg-paper"}`}>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="text-lg font-semibold text-navy-900" dir="auto">
              {o.title}
            </span>
            <span className="font-semibold text-navy-900" dir="ltr">
              {formatMoney(o.price_cents, o.currency, locale)}
            </span>
            {o.compare_at_cents && (
              <s className="text-sm text-muted" dir="ltr">
                {formatMoney(o.compare_at_cents, o.currency, locale)}
              </s>
            )}
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${o.is_active ? "bg-teal-50 text-teal-800" : "bg-paper-deep text-muted"}`}>
              {o.is_active ? t.active : t.inactive}
            </span>
            <span className="ms-auto flex gap-2">
              <form action={setPricingActive}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="value" value={String(!o.is_active)} />
                <button className="pricing-toggle rounded-full px-3 py-1 text-xs font-semibold text-navy-800 ring-1 ring-line hover:bg-paper">{o.is_active ? t.hide : t.show}</button>
              </form>
              <form action={deletePricingOption}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="id" value={o.id} />
                <ConfirmButton message={t.confirmDelete} className="rounded-full px-3 py-1 text-xs font-semibold text-crimson-700 ring-1 ring-crimson-600/30 hover:bg-crimson-50">
                  {t.delete}
                </ConfirmButton>
              </form>
            </span>
          </div>
          <ActionForm action={updatePricingOption} savedLabel={t.saved}>
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="id" value={o.id} />
            <OptionFields option={o} t={t} />
            <button className={`${primaryBtn} mt-3`}>{t.save}</button>
          </ActionForm>
        </div>
      ))}
      <details className="rounded-2xl border border-dashed border-navy-700/30 bg-white/60 p-4" open={options.length === 0}>
        <summary className="add-pricing cursor-pointer font-semibold text-navy-900">+ {t.add}</summary>
        <ActionForm action={addPricingOption} savedLabel={t.saved} resetOnSave className="mt-3">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="subject_id" value={subjectId} />
          <OptionFields t={t} />
          <button className={`${primaryBtn} save-pricing mt-3`}>{t.add}</button>
        </ActionForm>
      </details>
    </div>
  );
}

export type EnrolledStudent = { user_id: string; full_name: string; email: string; source: string; expires_at: string | null };

/** Students enrolled in a paid course, with manual enroll / remove. */
export function EnrolledStudents({ locale, subjectId, students, dict }: { locale: string; subjectId: string; students: EnrolledStudent[]; dict: Dictionary }) {
  const t = dict.enrolled;
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "medium" });
  return (
    <div className="grid gap-4">
      <ActionForm action={enrollByEmail} savedLabel={dict.pricing.saved} resetOnSave className="flex flex-wrap gap-2">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="subject_id" value={subjectId} />
        <input name="email" type="email" required placeholder={t.email} aria-label={t.email} dir="ltr" className={`${inputClass} min-w-0 flex-1`} />
        <button className={`${primaryBtn} enroll-student`}>{t.add}</button>
      </ActionForm>
      {students.length === 0 ? (
        <p className="text-sm text-muted">{t.empty}</p>
      ) : (
        <ul className="divide-y divide-line rounded-2xl border border-line bg-white">
          {students.map((s) => (
            <li key={s.user_id} className="enrolled-student flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-navy-900">{s.full_name || s.email}</span>
                <span className="block text-xs text-muted">
                  <bdi dir="ltr">{s.email}</bdi> · {s.source === "payment" ? t.payment : t.manual}
                  {s.expires_at ? ` · ${t.until} ${date.format(new Date(s.expires_at))}` : ""}
                </span>
              </span>
              <form action={unenroll}>
                <input type="hidden" name="locale" value={locale} />
                <input type="hidden" name="user_id" value={s.user_id} />
                <input type="hidden" name="subject_id" value={subjectId} />
                <ConfirmButton message={t.confirmRemove} className="text-sm font-medium text-crimson-700 hover:underline">
                  {t.remove}
                </ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
