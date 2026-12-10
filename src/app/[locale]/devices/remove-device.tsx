"use client";

import { useState, useTransition } from "react";
import { removeMyDevice } from "./actions";

type Labels = { remove: string; removeConfirm: string; waitUntil: string; removed: string };

export function RemoveDeviceButton({ id, locale, labels, errorLabel }: { id: string; locale: string; labels: Labels; errorLabel: string }) {
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(labels.removeConfirm)) return;
          start(async () => {
            const res = await removeMyDevice(id);
            if ("waitUntil" in res) {
              const date = new Date(`${res.waitUntil}T12:00:00`).toLocaleDateString(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
              setMessage(labels.waitUntil.replace("{date}", date));
            } else setMessage("error" in res ? errorLabel : labels.removed);
          });
        }}
        className="remove-device rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-crimson-700 transition hover:border-crimson-600 hover:bg-crimson-50 disabled:opacity-50"
      >
        {labels.remove}
      </button>
      {message && (
        <p role="status" className="device-message max-w-xs text-end text-xs text-muted">
          {message}
        </p>
      )}
    </div>
  );
}
