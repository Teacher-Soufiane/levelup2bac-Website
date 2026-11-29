"use client";

import { useActionState } from "react";
import type { FormState } from "@/app/[locale]/(auth)/actions";

export type Field = {
  name: "fullName" | "email" | "password";
  label: string;
  type: "text" | "email" | "password";
  autoComplete: string;
  hint?: string;
};

type Props = {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  locale: string;
  fields: Field[];
  submitLabel: string;
  pendingLabel: string;
  initialError?: string;
  /** Hide the form once the action reports success (e.g. "check your email"). */
  hideOnMessage?: boolean;
  /** Shown when sign-in fails because the email is not confirmed yet. */
  resend?: { action: (prev: FormState, formData: FormData) => Promise<FormState>; label: string };
};

export function AuthForm({ action, locale, fields, submitLabel, pendingLabel, initialError, hideOnMessage, resend }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: initialError });
  const done = Boolean(hideOnMessage && state.message);

  return (
    <div>
      {state.error && (
        <p id="form-error" role="alert" className="mb-5 rounded-xl border border-crimson-600/25 bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
          {state.error}
        </p>
      )}
      {state.message && (
        <p id="form-message" role="status" className="mb-5 rounded-xl border border-navy-800/15 bg-navy-50 px-4 py-3 text-sm text-navy-900">
          {state.message}
        </p>
      )}
      {resend && state.canResend && state.email && <ResendForm key={state.email} resend={resend} locale={locale} email={state.email} />}
      {!done && (
        <form action={formAction} className="space-y-4" noValidate>
          <input type="hidden" name="locale" value={locale} />
          {fields.map((f) => (
            <div key={f.name}>
              <label htmlFor={f.name} className="mb-1.5 block text-sm font-medium text-navy-900">
                {f.label}
              </label>
              <input
                id={f.name}
                name={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                required
                minLength={f.type === "password" ? 8 : undefined}
                defaultValue={f.name === "email" ? state.email : f.name === "fullName" ? state.fullName : undefined}
                dir={f.type === "email" ? "ltr" : undefined}
                aria-describedby={f.hint ? `${f.name}-hint` : undefined}
                className="block w-full rounded-xl border border-line bg-white px-4 py-3 text-base text-ink shadow-sm outline-none transition placeholder:text-muted/60 focus:border-navy-700 focus:ring-4 focus:ring-navy-100"
              />
              {f.hint && (
                <p id={`${f.name}-hint`} className="mt-1 text-xs text-muted">
                  {f.hint}
                </p>
              )}
            </div>
          ))}
          <button
            type="submit"
            disabled={pending}
            className="mt-2 w-full rounded-full bg-navy-800 px-6 py-3 font-semibold text-white transition hover:bg-navy-900 disabled:cursor-wait disabled:opacity-70"
          >
            {pending ? pendingLabel : submitLabel}
          </button>
        </form>
      )}
    </div>
  );
}

function ResendForm({ resend, locale, email }: { resend: NonNullable<Props["resend"]>; locale: string; email: string }) {
  const [state, formAction, pending] = useActionState(resend.action, {});
  if (state.message) {
    return (
      <p role="status" className="resend-done mb-5 rounded-xl border border-navy-800/15 bg-navy-50 px-4 py-3 text-sm text-navy-900">
        {state.message}
      </p>
    );
  }
  return (
    <form action={formAction} className="-mt-2 mb-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="email" value={email} />
      <button disabled={pending} className="text-sm font-semibold text-crimson-600 underline underline-offset-4 disabled:opacity-60">
        {resend.label}
      </button>
      {state.error && <p className="mt-1 text-sm text-crimson-700">{state.error}</p>}
    </form>
  );
}
