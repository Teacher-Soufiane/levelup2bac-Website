const swatch: Record<string, string> = {
  navy: "bg-navy-800",
  crimson: "bg-crimson-600",
  gold: "bg-gold-400",
  teal: "bg-teal-700",
  violet: "bg-violet-700",
};

/** Radio buttons shown as colour dots. Works without JavaScript. */
export function ColorPicker({
  name,
  defaultValue,
  label,
  options,
}: {
  name: string;
  defaultValue: string;
  label: string;
  options: { value: string; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-navy-900">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer" title={o.label}>
            <input type="radio" name={name} value={o.value} defaultChecked={o.value === defaultValue} className="peer sr-only" />
            <span
              className={`block h-8 w-8 rounded-full ring-offset-2 transition peer-checked:ring-2 peer-checked:ring-navy-900 peer-focus-visible:ring-2 peer-focus-visible:ring-gold-400 ${swatch[o.value]}`}
            />
            <span className="sr-only">{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
