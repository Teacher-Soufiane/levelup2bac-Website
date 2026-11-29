import { move, setPublished } from "@/app/[locale]/admin/actions";

type Table = "subjects" | "units" | "lessons" | "lesson_materials";

const iconBtn =
  "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted transition hover:border-navy-700 hover:text-navy-800 disabled:opacity-30";

/** Up/down arrows that reorder an item among its siblings. */
export function MoveButtons({
  table,
  id,
  locale,
  isFirst,
  isLast,
  labels,
}: {
  table: Table;
  id: string;
  locale: string;
  isFirst: boolean;
  isLast: boolean;
  labels: { up: string; down: string };
}) {
  return (
    <div className="flex gap-1">
      {(["up", "down"] as const).map((direction) => (
        <form key={direction} action={move}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="table" value={table} />
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="direction" value={direction} />
          <button
            className={iconBtn}
            disabled={direction === "up" ? isFirst : isLast}
            aria-label={direction === "up" ? labels.up : labels.down}
            title={direction === "up" ? labels.up : labels.down}
          >
            <svg viewBox="0 0 20 20" className={`h-4 w-4 ${direction === "down" ? "rotate-180" : ""}`} fill="currentColor" aria-hidden>
              <path d="M10 5l5 6H5l5-6z" />
            </svg>
          </button>
        </form>
      ))}
    </div>
  );
}

/** Published / draft badge that flips the state when clicked. */
export function PublishToggle({
  table,
  id,
  locale,
  published,
  labels,
}: {
  table: "subjects" | "units" | "lessons";
  id: string;
  locale: string;
  published: boolean;
  labels: { published: string; draft: string; publish: string; unpublish: string };
}) {
  return (
    <form action={setPublished}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="value" value={String(!published)} />
      <button
        title={published ? labels.unpublish : labels.publish}
        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold transition ${
          published
            ? "bg-teal-50 text-teal-800 ring-1 ring-teal-700/20 hover:bg-teal-100"
            : "bg-paper-deep text-muted ring-1 ring-line hover:text-navy-800"
        }`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${published ? "bg-teal-600" : "bg-muted/50"}`} aria-hidden />
        {published ? labels.published : labels.draft}
        <span className="sr-only"> · {published ? labels.unpublish : labels.publish}</span>
      </button>
    </form>
  );
}

export const inputClass =
  "block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-base text-ink shadow-sm outline-none transition focus:border-navy-700 focus:ring-4 focus:ring-navy-100";
export const primaryBtn =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:opacity-60";
export const ghostBtn =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-navy-800 transition hover:border-navy-700";
export const dangerBtn =
  "inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-crimson-700 transition hover:bg-crimson-50";
