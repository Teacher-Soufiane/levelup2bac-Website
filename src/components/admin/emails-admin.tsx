import type { Locale } from "@/i18n/config";
import { ActionForm } from "@/components/admin/action-form";
import { ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import type { getEmailAdmin } from "@/lib/emails/data";
import { EMAIL_KINDS, EMAIL_LOCALES, KIND_VARS, emailStrings } from "@/lib/emails/strings";
import { retryFailedEmails, saveBrevoKey, saveEmailSettings, saveEmailTemplate, sendTestEmail } from "@/app/[locale]/admin/emails/actions";

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const LANG_NAMES = { ar: "العربية", fr: "Français", en: "English" } as const;

function Step({ ok, title, text }: { ok: boolean; title: string; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-bold ${ok ? "bg-teal-600 text-white" : "bg-gold-400 text-navy-950"}`}>
        {ok ? "✓" : "!"}
      </span>
      <span>
        <span className="block font-semibold text-navy-900">{title}</span>
        <span className="block text-sm text-muted">{text}</span>
      </span>
    </li>
  );
}

/** Admin > Emails, from its data (null = setup file 26 not run yet). */
export function EmailsAdmin({ locale, data }: { locale: Locale; data: Awaited<ReturnType<typeof getEmailAdmin>> }) {
  const t = emailStrings(locale);
  const when = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Casablanca" });

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-1 max-w-3xl text-muted">{t.lead}</p>

      {!data ? (
        <p className="setup-26 mt-6 rounded-xl bg-gold-100 px-4 py-3 text-navy-900">{t.setupNeeded}</p>
      ) : (
        <div className="mt-6 grid gap-6">
          <section className={`${card} email-status p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-navy-900">{t.status}</h2>
            <ul className="mt-4 grid gap-3">
              <Step ok={data.status.key} title={t.stepKey} text={data.status.key ? t.stepKeyOk : t.stepKeyMissing} />
              <Step ok={data.status.cron} title={t.stepCron} text={data.status.cron ? t.stepCronOk : t.stepCronMissing} />
            </ul>
            <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
              {(
                [
                  [t.sentToday, `${data.status.sent_today} / ${data.settings.daily_limit}`],
                  [t.queued, String(data.status.queued)],
                  [t.failedWeek, String(data.status.failed_week)],
                ] as const
              ).map(([label, value]) => (
                <div key={label} className="rounded-xl bg-paper px-2 py-3">
                  <dd className="font-display text-2xl font-semibold text-navy-900" dir="ltr">
                    {value}
                  </dd>
                  <dt className="text-xs text-muted">{label}</dt>
                </div>
              ))}
            </dl>
            {data.status.failed_week > 0 && (
              <ActionForm action={retryFailedEmails} savedLabel={t.retried} className="mt-4">
                <input type="hidden" name="locale" value={locale} />
                <button className={ghostBtn}>{t.retry}</button>
              </ActionForm>
            )}
          </section>

          <section className={`${card} brevo-key p-5 sm:p-6`}>
            <details open={!data.status.key || undefined}>
              <summary className="cursor-pointer text-lg font-semibold text-navy-900">
                {t.keyLabel} {data.status.key && <span className="text-sm font-normal text-teal-700">· {t.stepKeyOk} ✓</span>}
              </summary>
              <ActionForm action={saveBrevoKey} savedLabel={t.keySaved} resetOnSave className="mt-3 grid gap-3">
                <input type="hidden" name="locale" value={locale} />
                <p className="text-sm text-muted">{t.keyHint}</p>
                <input name="api_key" type="password" autoComplete="off" required placeholder="xkeysib-…" dir="ltr" className={inputClass} />
                <div>
                  <button className={primaryBtn}>{t.keySave}</button>
                </div>
              </ActionForm>
            </details>
          </section>

          <section className={`${card} email-settings p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-navy-900">{t.settings}</h2>
            <ActionForm action={saveEmailSettings} savedLabel={t.saved} className="mt-4 grid gap-4">
              <input type="hidden" name="locale" value={locale} />
              <label className="block">
                <span className="mb-1 block text-sm font-medium text-navy-900">{t.language}</span>
                <select name="language" defaultValue={data.settings.language} className={inputClass}>
                  {(["ar", "fr", "en", "student"] as const).map((l) => (
                    <option key={l} value={l}>
                      {t.languages[l]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-navy-900">{t.inactiveDays}</span>
                  <input name="inactive_days" type="number" min={2} max={60} defaultValue={data.settings.inactive_days} dir="ltr" className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-navy-900">{t.expiryDays}</span>
                  <input name="expiry_days" type="number" min={1} max={60} defaultValue={data.settings.expiry_days} dir="ltr" className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1 block text-sm font-medium text-navy-900">{t.dailyLimit}</span>
                  <input name="daily_limit" type="number" min={0} max={300} defaultValue={data.settings.daily_limit} dir="ltr" className={inputClass} />
                  <span className="mt-1 block text-xs text-muted">{t.dailyLimitHint}</span>
                </label>
              </div>
              <div>
                <button className={primaryBtn}>{t.save}</button>
              </div>
            </ActionForm>
          </section>

          {EMAIL_KINDS.map((kind) => {
            const on = data.settings.enabled.includes(kind);
            const k = t.kinds[kind];
            return (
              <section key={kind} id={kind} className={`${card} email-kind scroll-mt-6`} data-kind={kind}>
                <div className="flex flex-wrap items-start gap-3 border-b border-line px-5 py-4 sm:px-6">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-semibold text-navy-900">{k.name}</h2>
                    <p className="text-sm text-muted">{k.when}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${on ? "bg-teal-600 text-white" : "bg-line text-muted"}`}>{on ? t.on : t.off}</span>
                </div>
                <div className="grid gap-4 p-5 sm:p-6">
                  <ActionForm action={saveEmailTemplate} savedLabel={t.saved} className="grid gap-4">
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="kind" value={kind} />
                    <label className="flex cursor-pointer items-center gap-3">
                      <input type="checkbox" name="enabled" defaultChecked={on} className="h-5 w-5 accent-navy-800" />
                      <span className="font-medium text-navy-900">{t.on}</span>
                    </label>
                    <p className="text-xs text-muted">
                      {t.placeholders}{" "}
                      {KIND_VARS[kind].map((v) => (
                        <span key={v} className="me-2 inline-block">
                          <code dir="ltr" className="rounded bg-paper px-1.5 py-0.5 text-navy-900">{`{{${v}}}`}</code> {t.vars[v]}
                        </span>
                      ))}
                    </p>
                    {EMAIL_LOCALES.map((loc) => {
                      const tpl = data.templates.find((x) => x.kind === kind && x.locale === loc);
                      const d = loc === "ar" ? "rtl" : "ltr";
                      return (
                        <details key={loc} open={loc === locale || undefined} className="email-lang rounded-2xl border border-line p-4">
                          <summary className="cursor-pointer font-semibold text-navy-900">{LANG_NAMES[loc]}</summary>
                          <div className="mt-3 grid gap-3">
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-navy-900">{t.subject}</span>
                              <input name={`subject_${loc}`} required maxLength={200} defaultValue={tpl?.subject ?? ""} dir={d} className={inputClass} />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-navy-900">{t.body}</span>
                              <textarea name={`body_${loc}`} required maxLength={5000} rows={8} defaultValue={tpl?.body ?? ""} dir={d} className={`${inputClass} leading-relaxed`} />
                            </label>
                            <label className="block">
                              <span className="mb-1 block text-xs font-semibold text-navy-900">{t.button}</span>
                              <input name={`button_${loc}`} maxLength={60} defaultValue={tpl?.button ?? ""} dir={d} className={inputClass} />
                            </label>
                          </div>
                        </details>
                      );
                    })}
                    <div>
                      <button className={primaryBtn}>{t.saveTemplate}</button>
                    </div>
                  </ActionForm>
                  <ActionForm action={sendTestEmail} savedLabel={t.testSent}>
                    <input type="hidden" name="locale" value={locale} />
                    <input type="hidden" name="kind" value={kind} />
                    <button className={`${ghostBtn} send-test`}>✉ {t.sendTest}</button>
                  </ActionForm>
                </div>
              </section>
            );
          })}

          <section className={`${card} email-log p-5 sm:p-6`}>
            <h2 className="text-lg font-semibold text-navy-900">{t.log}</h2>
            {data.log.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{t.logEmpty}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {data.log.map((m) => (
                  <li key={m.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        m.status === "sent" ? "bg-teal-600 text-white" : m.status === "failed" ? "bg-crimson-600 text-white" : "bg-gold-100 text-navy-900"
                      }`}
                    >
                      {t.logStatus[m.status]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-navy-900" dir="auto">
                        {m.subject}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        <bdi>{m.to_name || m.to_email}</bdi> · <bdi dir="ltr">{m.to_email}</bdi> · {t.kinds[m.kind as keyof typeof t.kinds]?.name ?? m.kind}
                      </span>
                      {m.status === "failed" && m.error && (
                        <span className="block truncate text-xs text-crimson-700" dir="ltr">
                          {m.error}
                        </span>
                      )}
                    </span>
                    <span className="text-xs text-muted" dir="ltr">
                      {when.format(new Date(m.sent_at ?? m.created_at))}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
