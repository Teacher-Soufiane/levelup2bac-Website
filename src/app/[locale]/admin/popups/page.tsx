import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { dir, isLocale, locales, type Locale } from "@/i18n/config";
import { getAdminPopups, popupStatus, type AdminPopup } from "@/lib/popups/data";
import { popupStrings } from "@/lib/popups/strings";
import { POPUP_AUDIENCES, POPUP_FREQUENCIES, POPUP_PAGES, POPUP_TRIGGERS } from "@/lib/popups/shared";
import { courseImageUrl } from "@/lib/course-page";
import { getDictionary } from "@/i18n/get-dictionary";
import { isBunnyUploadConfigured } from "@/lib/video/bunny";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { DayMonthYear } from "@/components/admin/date-fields";
import { dangerBtn, ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import { PopupImageField, PopupPreviewButton, PopupTriggerField, PopupVideoField } from "@/components/popups/admin-fields";
import { deletePopup, savePopup, togglePopup } from "./actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/popups">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: popupStrings(locale).adminTitle } : {};
}

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const label = "mb-1 block text-sm font-medium text-navy-900";
const legend = "mb-2 block text-sm font-semibold text-navy-900";
const check = "h-4 w-4 accent-navy-800";

function PopupFields({ locale, popup }: { locale: Locale; popup?: AdminPopup }) {
  const t = popupStrings(locale);
  const fid = popup?.id ?? "new";
  const pages = popup?.pages ?? ["home"];
  const langs = popup?.locales ?? [...locales];
  return (
    <>
      <input type="hidden" name="locale" value={locale} />
      {popup && <input type="hidden" name="id" value={popup.id} />}

      <label className="block">
        <span className={label}>{t.name}</span>
        <input name="name" maxLength={120} defaultValue={popup?.name ?? ""} placeholder={t.namePlaceholder} dir="auto" className={inputClass} />
      </label>

      <fieldset className="grid gap-4 rounded-2xl border border-line p-4 sm:grid-cols-2">
        <legend className="px-1 text-sm font-semibold text-navy-900">{t.content}</legend>
        <label className="block sm:col-span-2">
          <span className={label}>{t.title}</span>
          <input name="title" maxLength={200} defaultValue={popup?.title ?? ""} placeholder="🎓 عرض خاص: باك 2027" dir="auto" className={inputClass} />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>{t.body}</span>
          <textarea name="body" maxLength={2000} rows={3} defaultValue={popup?.body ?? ""} dir="auto" className={inputClass} />
        </label>
        <div className="sm:col-span-2">
          <span className={label}>{t.image}</span>
          <PopupImageField
            id={fid}
            initial={popup?.image_path ?? null}
            labels={{ add: t.imageAdd, change: t.imageChange, remove: t.imageRemove, uploading: t.uploading, failed: t.uploadFailed, tooBig: t.tooBig }}
          />
        </div>
        <div className="sm:col-span-2">
          <PopupVideoField
            initial={popup?.video_url ?? ""}
            initialVertical={popup?.video_vertical ?? false}
            labels={{ video: t.video, hint: t.videoHint, vertical: t.videoVertical }}
            library={isBunnyUploadConfigured ? { locale, labels: getDictionary(locale).videoLibrary } : undefined}
            className={inputClass}
          />
        </div>
        <label className="block">
          <span className={label}>{t.buttonLabel}</span>
          <input name="button_label" maxLength={80} defaultValue={popup?.button_label ?? ""} placeholder={t.buttonLabelPlaceholder} dir="auto" className={inputClass} />
        </label>
        <label className="block">
          <span className={label}>{t.buttonUrl}</span>
          <input name="button_url" maxLength={1000} defaultValue={popup?.button_url ?? ""} placeholder={`/${locale}/courses/…`} dir="ltr" className={inputClass} />
          <span className="mt-1 block text-xs text-muted">{t.buttonUrlHint}</span>
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>{t.coupon}</span>
          <input name="coupon_code" maxLength={40} defaultValue={popup?.coupon_code ?? ""} placeholder="BAC2027" dir="ltr" className={`${inputClass} font-mono uppercase sm:w-60`} />
          <span className="mt-1 block text-xs text-muted">{t.couponHint}</span>
        </label>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <fieldset>
          <legend className={legend}>{t.where}</legend>
          <div className="grid gap-2">
            {POPUP_PAGES.map((p) => (
              <label key={p} className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" name="pages" value={p} defaultChecked={pages.includes(p)} className={check} />
                <span className={p === "all" ? "font-semibold" : ""}>{t.pages[p]}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{t.pagesHint}</p>
        </fieldset>

        <div className="space-y-5">
          <fieldset>
            <legend className={legend}>{t.when}</legend>
            <PopupTriggerField
              name="trigger"
              initial={popup?.trigger ?? "delay"}
              initialDelay={popup?.delay_seconds ?? 5}
              options={POPUP_TRIGGERS.map((v) => ({ value: v, label: t.triggers[v] }))}
              delayLabel={t.delaySeconds}
              exitHint={t.exitHint}
              className={inputClass}
            />
          </fieldset>
          <fieldset>
            <legend className={legend}>{t.languages}</legend>
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {locales.map((l) => (
                <label key={l} className="flex cursor-pointer items-center gap-2">
                  <input type="checkbox" name="locales" value={l} defaultChecked={langs.includes(l)} className={check} />
                  {t.languageNames[l]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <fieldset>
          <legend className={legend}>{t.who}</legend>
          <div className="grid gap-2">
            {POPUP_AUDIENCES.map((a) => (
              <label key={a} className="flex cursor-pointer items-center gap-2">
                <input type="radio" name="audience" value={a} defaultChecked={(popup?.audience ?? "everyone") === a} className={check} />
                {t.audiences[a]}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={legend}>{t.howOften}</legend>
          <div className="grid gap-2">
            {POPUP_FREQUENCIES.map((f) => (
              <label key={f} className="flex cursor-pointer items-center gap-2">
                <input type="radio" name="frequency" value={f} defaultChecked={(popup?.frequency ?? "once") === f} className={check} />
                {t.frequencies[f]}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{t.frequencyHint}</p>
        </fieldset>
      </div>

      <fieldset>
        <legend className={legend}>{t.dates}</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3">
          <div>
            <span className="mb-1 block text-xs text-muted">{t.startsOn}</span>
            <DayMonthYear name="starts_on" defaultValue={popup?.starts_on ?? ""} labels={t.dayLabels} />
          </div>
          <div>
            <span className="mb-1 block text-xs text-muted">{t.endsOn}</span>
            <DayMonthYear name="ends_on" defaultValue={popup?.ends_on ?? ""} labels={t.dayLabels} />
          </div>
        </div>
        <p className="mt-2 text-xs text-muted">{t.datesHint}</p>
      </fieldset>

      <label className="flex cursor-pointer items-center gap-3 font-semibold text-navy-900">
        <input type="checkbox" name="is_active" defaultChecked={popup?.is_active ?? true} className="h-5 w-5 accent-navy-800" />
        {t.active}
      </label>

      <div>
        <button className={primaryBtn}>{t.save}</button>
      </div>
    </>
  );
}

export default async function AdminPopupsPage({ params }: PageProps<"/[locale]/admin/popups">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = popupStrings(locale);
  const popups = await getAdminPopups();
  const cardLabels = { close: t.close, copy: t.copy, copied: t.copied, couponLabel: t.couponLabel };
  const badge = {
    on: "bg-teal-600 text-white",
    off: "bg-line text-muted",
    scheduled: "bg-gold-100 text-navy-900",
    ended: "bg-crimson-50 text-crimson-700",
  } as const;

  return (
    <div className="admin-popups-page space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-navy-900">{t.adminTitle}</h1>
        <p className="mt-1 text-muted">{t.adminLead}</p>
      </div>

      {popups === null ? (
        <p role="alert" className="rounded-[var(--radius-card)] border border-gold-400 bg-gold-100 px-5 py-4 text-navy-900">
          ⚠ {t.setupNeeded}
        </p>
      ) : (
        <>
          <section>
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.list}</h2>
            {popups.length === 0 ? (
              <p className="text-sm text-muted">{t.none}</p>
            ) : (
              <ul className="space-y-3">
                {popups.map((p) => {
                  const status = popupStatus(p);
                  const thumb = courseImageUrl(p.image_path);
                  return (
                    <li key={p.id} className={`${card} admin-popup overflow-hidden`}>
                      <details>
                        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-2 p-4">
                          {p.video_url && !thumb ? (
                            <span className="flex h-10 w-14 items-center justify-center rounded-lg bg-navy-900 text-lg text-white">▶</span>
                          ) : thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element -- small preview of the uploaded picture
                            <img src={thumb} alt="" className="h-10 w-14 rounded-lg object-cover" />
                          ) : (
                            <span className="flex h-10 w-14 items-center justify-center rounded-lg bg-navy-50 text-lg">🪟</span>
                          )}
                          <span className="min-w-0">
                            <span className="block font-semibold text-navy-900" dir="auto">
                              {p.name || p.title || "—"}
                            </span>
                            <span className="block text-xs text-muted">
                              {(p.pages.includes("all") ? [t.pages.all] : p.pages.map((x) => t.pages[x as keyof typeof t.pages] ?? x)).join(locale === "ar" ? "، " : ", ")} · {t.triggers[p.trigger]} ·{" "}
                              {t.audiences[p.audience]}
                            </span>
                          </span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${badge[status]}`}>{t[status]}</span>
                          <span className="text-xs text-muted" dir="auto">
                            👁 {p.views} {t.views} · 👆 {p.clicks} {t.clicks}
                          </span>
                          <span className="ms-auto text-sm font-semibold text-navy-800">{t.edit} ✎</span>
                        </summary>
                        <div className="border-t border-line p-4 sm:p-5">
                          <ActionForm action={savePopup} savedLabel={t.saved} className="grid gap-5">
                            <PopupFields locale={locale} popup={p} />
                          </ActionForm>
                        </div>
                      </details>
                      <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-2.5">
                        <PopupPreviewButton popup={p} label={t.preview} labels={cardLabels} className={ghostBtn} dir={dir(locale)} />
                        <form action={togglePopup}>
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="on" value={p.is_active ? "0" : "1"} />
                          <button className={ghostBtn}>{p.is_active ? `⏸ ${t.turnOff}` : `▶ ${t.turnOn}`}</button>
                        </form>
                        <form action={deletePopup} className="ms-auto">
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={p.id} />
                          <ConfirmButton message={t.deleteConfirm} className={dangerBtn}>
                            {t.delete}
                          </ConfirmButton>
                        </form>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className={`${card} p-5 sm:p-6`} id="new-popup">
            <h2 className="mb-4 text-lg font-semibold text-navy-900">＋ {t.add}</h2>
            <ActionForm action={savePopup} savedLabel={t.saved} className="grid gap-5" resetOnSave>
              <PopupFields locale={locale} />
            </ActionForm>
          </section>
        </>
      )}
    </div>
  );
}
