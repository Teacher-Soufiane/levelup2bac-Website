"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Section = { kinds: string[]; always?: boolean; node: ReactNode };

/**
 * Shows the fields that belong to the activity type picked in the form's
 * "kind" menu, as soon as it changes (not only after saving). Fields of other
 * types are disabled, so they are neither submitted nor required.
 */
export function KindFields({ initialKind, sections }: { initialKind: string; sections: Section[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState(initialKind);

  useEffect(() => {
    const select = ref.current?.closest("form")?.querySelector<HTMLSelectElement>('select[name="kind"]');
    if (!select) return;
    const onChange = () => setKind(select.value);
    select.addEventListener("change", onChange);
    return () => select.removeEventListener("change", onChange);
  }, []);

  return (
    <div ref={ref} className="kind-fields space-y-4" data-kind={kind}>
      {sections.map((s, i) => {
        const active = s.always || s.kinds.includes(kind);
        return (
          <fieldset key={i} disabled={!active} hidden={!active} className="min-w-0" data-kinds={s.kinds.join(" ")}>
            {s.node}
          </fieldset>
        );
      })}
    </div>
  );
}
