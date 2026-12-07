"use client";

/**
 * A title that looks like text and is edited in place: click, type, then
 * Enter or click away saves it (through the surrounding ActionForm).
 * Escape puts the old title back.
 */
export function InlineTitle({ defaultValue, label, className }: { defaultValue: string; label: string; className: string }) {
  return (
    <input
      name="title"
      defaultValue={defaultValue}
      maxLength={160}
      required
      aria-label={label}
      title={label}
      dir="auto"
      className={className}
      onBlur={(e) => {
        const el = e.currentTarget;
        if (el.value.trim() && el.value !== el.defaultValue) el.form?.requestSubmit();
        else el.value = el.defaultValue;
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.value = e.currentTarget.defaultValue;
          e.currentTarget.blur();
        }
      }}
    />
  );
}
