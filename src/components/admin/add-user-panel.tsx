"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { addUser } from "@/app/[locale]/admin/actions";
import { ghostBtn, inputClass, primaryBtn } from "@/components/admin/controls";
import type { getDictionary } from "@/i18n/get-dictionary";
import type { PaymentMethod } from "@/lib/pricing";

type Dict = ReturnType<typeof getDictionary>;

/** One labelled row of the panel: explanation on one side, fields on the other. */
function Row({ title, lead, children }: { title: string; lead?: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 border-b border-line py-5 last:border-0 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
      <div>
        <h3 className="text-sm font-semibold text-navy-900">{title}</h3>
        {lead && <p className="mt-1 text-sm text-muted">{lead}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const check = "h-4 w-4 shrink-0 rounded border-line accent-navy-800";

/** "Add user" button and its side panel with two tabs: user details and enrollment. */
export function AddUserPanel({
  locale,
  t,
  methods,
  methodChoices,
  closeLabel,
  courses,
  openOnLoad = false,
}: {
  locale: string;
  t: Dict["addUser"];
  methods: Record<PaymentMethod, string>;
  /** Methods to offer, in order (one per bank after setup file 18). */
  methodChoices: PaymentMethod[];
  closeLabel: string;
  courses: { id: string; title: string }[];
  /** Opens the panel right away (the sidebar's "Add user" link). */
  openOnLoad?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (openOnLoad && !ref.current?.open) ref.current?.showModal();
  }, [openOnLoad]);
  const [tab, setTab] = useState<"details" | "enroll">("details");
  const [expiry, setExpiry] = useState(false);
  const [payment, setPayment] = useState(false);
  const [state, formAction, pending] = useActionState(addUser, {});
  const today = new Date().toISOString().slice(0, 10);

  const tabBtn = (k: "details" | "enroll", label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === k}
      onClick={() => setTab(k)}
      className={`add-user-tab-${k} -mb-px border-b-2 px-4 py-3 text-sm font-semibold transition ${
        tab === k ? "border-crimson-600 text-navy-900" : "border-transparent text-muted hover:text-navy-800"
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <button type="button" className={`${primaryBtn} add-user`} onClick={() => ref.current?.showModal()}>
        + {t.button}
      </button>
      <dialog
        ref={ref}
        aria-label={t.title}
        onClose={() => {
          // Drop ?add=1 so the sidebar link can open the panel again.
          const url = new URL(window.location.href);
          if (url.searchParams.has("add")) {
            url.searchParams.delete("add");
            router.replace(url.pathname + url.search, { scroll: false });
          }
        }}
        className="add-user-panel m-0 ms-auto h-dvh max-h-none w-full max-w-3xl border-s border-line bg-white p-0 text-ink shadow-2xl backdrop:bg-navy-950/60 backdrop:backdrop-blur-sm"
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <form
          className="flex h-full flex-col"
          aria-busy={pending}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(() => formAction(data));
          }}
        >
          <input type="hidden" name="locale" value={locale} />
          <div className="flex items-center justify-between border-b border-line bg-paper px-5 py-4">
            <h2 className="font-display text-2xl font-semibold text-navy-900">{t.title}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label={closeLabel} className="flex h-9 w-9 items-center justify-center rounded-full text-muted hover:bg-white hover:text-navy-900">
              ✕
            </button>
          </div>
          <div role="tablist" className="flex gap-1 border-b border-line px-3">
            {tabBtn("details", t.tabDetails)}
            {tabBtn("enroll", t.tabEnroll)}
          </div>

          <fieldset disabled={pending} className="min-h-0 flex-1 overflow-y-auto px-5">
            {/* Both tabs stay in the form, so switching never loses what was typed. */}
            <div role="tabpanel" className={tab === "details" ? "" : "hidden"}>
              <Row title={t.detailsTitle} lead={t.detailsLead}>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.firstName}</span>
                    <input name="first_name" maxLength={60} autoComplete="off" className={inputClass} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.lastName}</span>
                    <input name="last_name" maxLength={60} autoComplete="off" className={inputClass} />
                  </label>
                </div>
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.email}</span>
                  <input name="email" type="email" dir="ltr" maxLength={320} autoComplete="off" className={inputClass} />
                </label>
                <label className="mt-3 block">
                  <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.language}</span>
                  <select name="language" defaultValue={locale} className={inputClass}>
                    <option value="fr">Français</option>
                    <option value="ar">العربية</option>
                    <option value="en">English</option>
                  </select>
                </label>
              </Row>
              <div className="mt-4 rounded-2xl border border-navy-100 bg-navy-50/60 p-4 text-sm">
                <p className="font-semibold text-navy-900">ⓘ {t.inviteTitle}</p>
                <p className="mt-1 text-navy-800">{t.inviteLead}</p>
              </div>
              <Row title={t.tagsTitle} lead={t.tagsLead}>
                <input name="tags" maxLength={400} placeholder={t.tagsPlaceholder} className={inputClass} />
              </Row>
              <div className="py-4">
                <button type="button" onClick={() => setTab("enroll")} className={`${ghostBtn} go-enroll`}>
                  {t.tabEnroll} →
                </button>
              </div>
            </div>

            <div role="tabpanel" className={tab === "enroll" ? "" : "hidden"}>
              <Row title={t.coursesTitle} lead={t.coursesLead}>
                {courses.length === 0 ? (
                  <p className="text-sm text-muted">{t.noCourses}</p>
                ) : (
                  <div className="add-user-courses max-h-56 space-y-1 overflow-y-auto rounded-xl border border-line p-2">
                    {courses.map((c) => (
                      <label key={c.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm hover:bg-paper">
                        <input type="checkbox" name="subjects" value={c.id} className={check} />
                        <span className="min-w-0 truncate">{c.title}</span>
                      </label>
                    ))}
                  </div>
                )}
              </Row>
              <Row title={t.expiryTitle} lead={t.expiryLead}>
                <label className="flex items-center gap-2.5 text-sm">
                  <input type="checkbox" name="set_expiry" checked={expiry} onChange={(e) => setExpiry(e.target.checked)} className={check} />
                  {t.expiryToggle}
                </label>
                {expiry && (
                  <label className="mt-3 block">
                    <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.expiryDate}</span>
                    <input type="date" name="expires_at" min={today} className={inputClass} />
                  </label>
                )}
              </Row>
              <Row title={t.paymentTitle} lead={t.paymentLead}>
                <label className="flex items-center gap-2.5 text-sm">
                  <input type="checkbox" name="payment" checked={payment} onChange={(e) => setPayment(e.target.checked)} className={check} />
                  {t.paymentToggle}
                </label>
                {payment && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.amount}</span>
                      <input name="amount" inputMode="decimal" dir="ltr" maxLength={12} className={inputClass} />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-navy-900">{t.method}</span>
                      <select name="method" defaultValue={methodChoices[0]} className={inputClass}>
                        {methodChoices.map((m) => (
                          <option key={m} value={m}>
                            {methods[m]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </Row>
              <Row title={t.completionTitle}>
                <label className="flex items-center gap-2.5 text-sm">
                  <input type="checkbox" name="complete" className={check} />
                  {t.completionToggle}
                </label>
              </Row>
              <Row title={t.notesTitle} lead={t.notesLead}>
                <textarea name="note" rows={3} maxLength={2000} placeholder={t.notesPlaceholder} className={inputClass} />
              </Row>
            </div>
          </fieldset>

          <div className="border-t border-line bg-white px-5 py-4">
            {state.error && (
              <p role="alert" className="form-error mb-3 text-sm text-crimson-700">
                {state.error}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <button className={`${primaryBtn} add-user-submit`} disabled={pending}>
                {t.submit}
              </button>
              <button type="button" className={ghostBtn} onClick={() => ref.current?.close()}>
                {t.cancel}
              </button>
            </div>
          </div>
        </form>
      </dialog>
    </>
  );
}
