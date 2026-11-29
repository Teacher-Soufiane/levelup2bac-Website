"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import type { AdminFormState } from "@/app/[locale]/admin/actions";

type Props = {
  action: (prev: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  children: React.ReactNode;
  savedLabel?: string;
  className?: string;
  /** Clear the inputs after a successful submit (for "add" forms). */
  resetOnSave?: boolean;
};

/** A form bound to an admin server action, showing its error or a brief "saved" note. */
export function ActionForm({ action, children, savedLabel, className, resetOnSave }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const formRef = useRef<HTMLFormElement>(null);
  // The "saved" note belongs to one result; it hides itself after a moment.
  const [dismissed, setDismissed] = useState<AdminFormState | null>(null);
  const showSaved = Boolean(state.saved) && dismissed !== state;

  useEffect(() => {
    if (!state.saved) return;
    if (resetOnSave) formRef.current?.reset();
    const timer = setTimeout(() => setDismissed(state), 2500);
    return () => clearTimeout(timer);
  }, [state, resetOnSave]);

  return (
    <form
      ref={formRef}
      className={className}
      aria-busy={pending}
      // Submitting through onSubmit (instead of action=) stops React from
      // clearing the fields afterwards, so nothing typed is lost on an error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
    >
      <fieldset disabled={pending} className="contents">
        {children}
      </fieldset>
      {state.error && (
        <p role="alert" className="form-error mt-2 text-sm text-crimson-700">
          {state.error}
        </p>
      )}
      {showSaved && savedLabel && (
        <p role="status" className="form-saved mt-2 text-sm text-teal-700">
          {savedLabel}
        </p>
      )}
    </form>
  );
}
