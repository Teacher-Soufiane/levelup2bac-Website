"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { checkImport, exportQuestions, importQuestions, type ImportSummary } from "@/app/[locale]/admin/game-zone/actions";
import { CSV_COLUMNS, CSV_HELP, TEMPLATE_ROWS, checkHeader, formToRow, parseCsv, rowToPayload, toCsv, type CsvRow, type ParsedRow } from "@/lib/game-zone/csv";
import { QTYPE_INFO, isQType } from "@/lib/game-zone/admin";
import { Card, ErrorBox, Pill, Spinner, btn, input, label, useConfirm, useToast } from "./ui";

const MAX_ROWS = 1000;
const MAX_BYTES = 2 * 1024 * 1024;

type Row = ParsedRow & { duplicate: boolean; updates: boolean; checked: boolean };
type Filter = "all" | "ready" | "errors" | "warnings" | "duplicates";

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const today = () => new Date().toISOString().slice(0, 10);

export function ImportExport({ base, units }: { base: string; units: { unit: number; title: string }[] }) {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const [fileName, setFileName] = useState<string | null>(null);
  const [header, setHeader] = useState<{ errors: string[]; warnings: string[] } | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [raw, setRaw] = useState<CsvRow[]>([]);
  const [emptyLines, setEmptyLines] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [keepDup, setKeepDup] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [skippedLines, setSkippedLines] = useState<{ line: number; reason: string[] }[]>([]);
  const [exportUnit, setExportUnit] = useState<string>("all");
  const [withArchived, setWithArchived] = useState(false);

  const reset = () => {
    setFileName(null);
    setHeader(null);
    setRows([]);
    setRaw([]);
    setSummary(null);
    setSkippedLines([]);
    setError(null);
    setFilter("all");
  };

  const read = async (file: File) => {
    reset();
    if (!/\.(csv|txt)$/i.test(file.name)) return setError("Choose a .csv file. In Excel: File → Save as → CSV UTF-8.");
    if (file.size > MAX_BYTES) return setError("The file is too big (2 MB at most). Split it into smaller files.");
    setBusy("read");
    const text = await file.text();
    const parsed = parseCsv(text);
    const h = checkHeader(parsed.header);
    setFileName(file.name);
    setHeader(h);
    if (h.errors.length) return setBusy(null);
    const objs: CsvRow[] = [];
    const lines: number[] = [];
    let empty = 0;
    parsed.rows.forEach((cells, i) => {
      if (cells.every((c) => !c.trim())) {
        empty++;
        return;
      }
      objs.push(Object.fromEntries(parsed.header.map((k, j) => [k, cells[j] ?? ""])) as CsvRow);
      lines.push(i + 2);
    });
    setEmptyLines(empty);
    if (!objs.length) {
      setBusy(null);
      return setError("The file has no question rows.");
    }
    if (objs.length > MAX_ROWS) {
      setBusy(null);
      return setError(`The file has ${objs.length} rows. Import at most ${MAX_ROWS} at a time: split it into smaller files.`);
    }
    const local = objs.map((o, i) => rowToPayload(o, lines[i]));
    setRaw(objs);
    // Rows without local errors are checked by the database (same rules as the editor).
    const sendable = local.filter((r) => r.payload);
    const base: Row[] = local.map((r) => ({ ...r, duplicate: false, updates: false, checked: false }));
    if (sendable.length) {
      const res = await checkImport(sendable.map((r) => r.payload!));
      if (!res.ok) {
        setBusy(null);
        setRows(base);
        return setError(res.error);
      }
      let k = 0;
      for (const r of base) {
        if (!r.payload) continue;
        const c = res.data[k++];
        r.errors = [...r.errors, ...c.errors];
        r.warnings = [...r.warnings, ...c.warnings.filter((w) => !r.warnings.includes(w))];
        r.duplicate = c.duplicate;
        r.updates = c.warnings.some((w) => w.startsWith("Updates existing"));
        r.checked = true;
      }
    }
    setRows(base);
    setBusy(null);
  };

  const counts = useMemo(() => {
    const ready = rows.filter((r) => !r.errors.length && (!r.duplicate || keepDup || Boolean(r.payload?.id)));
    return {
      total: rows.length,
      ready: ready.length,
      created: ready.filter((r) => !r.updates).length,
      updated: ready.filter((r) => r.updates).length,
      errors: rows.filter((r) => r.errors.length).length,
      warnings: rows.filter((r) => r.warnings.length).length,
      duplicates: rows.filter((r) => r.duplicate && !r.errors.length).length,
      noExplanation: rows.filter((r) => r.warnings.includes("No explanation.")).length,
    };
  }, [rows, keepDup]);

  const shown = rows.filter((r) =>
    filter === "ready"
      ? !r.errors.length && (!r.duplicate || keepDup || Boolean(r.payload?.id))
      : filter === "errors"
        ? r.errors.length > 0
        : filter === "warnings"
          ? r.warnings.length > 0
          : filter === "duplicates"
            ? r.duplicate
            : true,
  );

  const doImport = async () => {
    const ok = await confirm({
      title: `Import ${counts.ready} question${counts.ready === 1 ? "" : "s"}?`,
      body: (
        <>
          {counts.created} new, {counts.updated} updated.
          {counts.total - counts.ready > 0 && (
            <>
              {" "}
              {counts.total - counts.ready} row{counts.total - counts.ready === 1 ? "" : "s"} will not be imported (errors{keepDup ? "" : " or duplicates"}); you will get the list.
            </>
          )}
          {counts.updated > 0 && " Updated questions keep their students' answers and XP."}
        </>
      ),
      confirm: "Import",
    });
    if (!ok) return;
    // Only rows without local errors go to the database; the others are reported here.
    const sent = rows.filter((r) => r.payload);
    setBusy("import");
    setError(null);
    const res = await importQuestions(
      sent.map((r) => r.payload!),
      keepDup,
    );
    setBusy(null);
    if (!res.ok) return setError(res.error);
    const skipped = [
      ...rows.filter((r) => !r.payload).map((r) => ({ line: r.line, reason: r.errors })),
      ...res.data.skipped.map((s) => ({ line: sent[s.row - 1]?.line ?? s.row, reason: s.reason })),
    ].sort((a, b) => a.line - b.line);
    setSummary({ ...res.data, rows: rows.length });
    setSkippedLines(skipped);
    toast("ok", `Import done: ${res.data.created} added, ${res.data.updated} updated, ${skipped.length} not imported.`);
    router.refresh();
  };

  const downloadSkipped = () => {
    const byLine = new Map(rows.map((r, i) => [r.line, raw[i]]));
    const lines = skippedLines.map((s) => ({ ...(byLine.get(s.line) ?? {}), reason: s.reason.join(" / "), line: String(s.line) }));
    const cols = [...CSV_COLUMNS, "line", "reason"] as const;
    const esc = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    const text = "﻿" + [cols.join(","), ...lines.map((l) => cols.map((c) => esc((l as Record<string, string>)[c] ?? "")).join(","))].join("\r\n") + "\r\n";
    download(`not-imported-${today()}.csv`, text);
  };

  const doExport = async () => {
    setBusy("export");
    const res = await exportQuestions(exportUnit === "all" ? null : Number(exportUnit), withArchived);
    setBusy(null);
    if (!res.ok) return toast("error", res.error);
    if (!res.data.length) return toast("info", "No question to export.");
    download(`game-zone-questions-${exportUnit === "all" ? "all" : `unit-${exportUnit}`}-${today()}.csv`, toCsv(res.data.map(formToRow)));
    toast("ok", `${res.data.length} questions exported.`);
  };

  return (
    <div className="grid gap-6">
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="grid content-start gap-3">
          <h3 className="font-semibold text-navy-900">1. Get the template</h3>
          <p className="text-sm text-muted">
            One question per row. It has one example of each of the 10 question types. Lists (choices, accepted answers, sentence pieces) are separated by <b>|</b>.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btn.secondary} onClick={() => download("game-zone-template.csv", toCsv(TEMPLATE_ROWS))}>
              ⬇ Download the template
            </button>
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold text-[#2449c4]">What goes in each column?</summary>
            <dl className="mt-2 grid gap-1.5">
              {CSV_COLUMNS.map((c) => (
                <div key={c} className="grid grid-cols-[7rem_1fr] gap-2">
                  <dt className="font-mono text-xs text-navy-900">{c}</dt>
                  <dd className="text-xs text-muted">{CSV_HELP[c]}</dd>
                </div>
              ))}
            </dl>
          </details>
        </Card>
        <Card className="grid content-start gap-3">
          <h3 className="font-semibold text-navy-900">Export the bank</h3>
          <p className="text-sm text-muted">Download questions to edit them in Excel, then import the file again: rows that keep their ID update the same question.</p>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className={label} htmlFor="ex-unit">
                Unit
              </label>
              <select id="ex-unit" className={input} value={exportUnit} onChange={(e) => setExportUnit(e.target.value)}>
                <option value="all">All units</option>
                {units.map((u) => (
                  <option key={u.unit} value={u.unit}>
                    {u.unit}. {u.title}
                  </option>
                ))}
              </select>
            </div>
            <label className="flex items-center gap-2 pb-2.5 text-sm">
              <input type="checkbox" className="accent-[#2f5bea]" checked={withArchived} onChange={(e) => setWithArchived(e.target.checked)} />
              Include archived
            </label>
            <button type="button" className={btn.secondary} disabled={busy === "export"} onClick={doExport}>
              {busy === "export" ? <Spinner /> : "⬇"} Export CSV
            </button>
          </div>
        </Card>
      </div>

      <Card className="grid gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-semibold text-navy-900">2. Upload your file</h3>
          {fileName && (
            <button type="button" className={btn.ghost} onClick={reset}>
              Start again
            </button>
          )}
        </div>
        <label
          className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-navy-100 px-4 py-8 text-center hover:border-[#2f5bea] hover:bg-[#eef2ff]/40"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) void read(f);
          }}
        >
          <span className="text-3xl" aria-hidden>
            📄
          </span>
          <span className="font-semibold text-navy-900">{busy === "read" ? "Checking every row…" : fileName ? `${fileName} — choose another file` : "Choose a CSV file, or drop it here"}</span>
          <span className="text-xs text-muted">CSV UTF-8 (comma or semicolon), up to {MAX_ROWS} rows. Nothing is saved at this step.</span>
          <input
            type="file"
            accept=".csv,text/csv"
            className="sr-only"
            disabled={busy !== null}
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) void read(f);
            }}
          />
        </label>
        {busy === "read" && (
          <p className="flex items-center gap-2 text-sm text-muted">
            <Spinner /> Checking the rows with the same rules as the question editor…
          </p>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        {header?.errors.map((e) => <ErrorBox key={e}>{e}</ErrorBox>)}
        {header?.warnings.map((w) => (
          <p key={w} className="rounded-lg bg-gold-100/60 px-3 py-2 text-sm text-amber-800">
            {w}
          </p>
        ))}
      </Card>

      {rows.length > 0 && !summary && (
        <Card className="grid gap-4">
          <h3 className="font-semibold text-navy-900">3. Check the preview</h3>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show rows">
            {(
              [
                ["all", `All rows · ${counts.total}`],
                ["ready", `Ready · ${counts.ready}`],
                ["errors", `Errors · ${counts.errors}`],
                ["duplicates", `Duplicates · ${counts.duplicates}`],
                ["warnings", `Warnings · ${counts.warnings}`],
              ] as [Filter, string][]
            ).map(([f, t]) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ring-1 ${filter === f ? "bg-navy-900 text-white ring-navy-900" : "bg-white text-navy-900 ring-navy-100 hover:ring-navy-700/40"}`}
              >
                {t}
              </button>
            ))}
          </div>
          <ul className="text-sm text-muted">
            {emptyLines > 0 && <li>{emptyLines} empty line(s) ignored.</li>}
            {counts.noExplanation > 0 && <li>{counts.noExplanation} row(s) have no explanation (needed to publish).</li>}
          </ul>
          <div className="overflow-x-auto rounded-xl border border-navy-100">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="bg-navy-50 text-xs text-muted">
                <tr>
                  <th className="px-3 py-2 font-semibold">Line</th>
                  <th className="px-3 py-2 font-semibold">Type</th>
                  <th className="px-3 py-2 font-semibold">Unit</th>
                  <th className="px-3 py-2 font-semibold">Question</th>
                  <th className="px-3 py-2 font-semibold">Result</th>
                </tr>
              </thead>
              <tbody>
                {shown.slice(0, 300).map((r) => (
                  <tr key={r.line} className={`border-t border-navy-100 align-top ${r.errors.length ? "bg-crimson-50/40" : ""}`}>
                    <td className="px-3 py-2 text-muted tabular-nums">{r.line}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{isQType(r.summary.type) ? `${QTYPE_INFO[r.summary.type].icon} ${QTYPE_INFO[r.summary.type].label}` : r.summary.type || "—"}</td>
                    <td className="px-3 py-2">{r.summary.unit}</td>
                    <td className="max-w-[24rem] px-3 py-2">
                      <span className="line-clamp-2 text-navy-900">{r.summary.text || "—"}</span>
                      {r.summary.id && <span className="font-mono text-xs text-muted">{r.summary.id}</span>}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        {r.errors.length ? (
                          <Pill tone="red">Not imported</Pill>
                        ) : r.duplicate && !keepDup && !r.payload?.id ? (
                          <Pill tone="gold">Skipped: duplicate</Pill>
                        ) : r.updates ? (
                          <Pill tone="cobalt">Updates</Pill>
                        ) : (
                          <Pill tone="green">New</Pill>
                        )}
                        <span className="text-xs text-muted">{r.summary.status}</span>
                      </div>
                      {r.errors.map((e) => (
                        <p key={e} className="mt-1 text-xs text-crimson-700">
                          {e}
                        </p>
                      ))}
                      {r.warnings
                        .filter((w) => !w.startsWith("Updates existing"))
                        .map((w) => (
                          <p key={w} className="mt-1 text-xs text-amber-800">
                            {w}
                          </p>
                        ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {shown.length > 300 && <p className="text-xs text-muted">Showing 300 of {shown.length} rows. Use the filters to see the others.</p>}
          {counts.duplicates > 0 && (
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" className="mt-0.5 accent-[#2f5bea]" checked={keepDup} onChange={(e) => setKeepDup(e.target.checked)} />
              <span>
                <b className="text-navy-900">Import duplicates anyway</b>
                <span className="block text-muted">Off: rows that repeat a question already in the bank or earlier in the file are skipped.</span>
              </span>
            </label>
          )}
          <div className="flex flex-wrap items-center gap-3 border-t border-navy-100 pt-4">
            <button type="button" className={btn.primary} disabled={busy !== null || counts.ready === 0} onClick={doImport}>
              {busy === "import" && <Spinner />} Import {counts.ready} question{counts.ready === 1 ? "" : "s"}
            </button>
            <span className="text-sm text-muted">
              {counts.created} new · {counts.updated} updated · {counts.total - counts.ready} not imported
            </span>
          </div>
        </Card>
      )}

      {summary && (
        <Card className="grid gap-4">
          <h3 className="font-semibold text-navy-900">Import summary</h3>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Rows in the file", summary.rows],
              ["Added", summary.created],
              ["Updated", summary.updated],
              ["Not imported", skippedLines.length],
            ].map(([t, n]) => (
              <div key={t} className="rounded-xl bg-navy-50 px-4 py-3">
                <dt className="text-xs text-muted">{t}</dt>
                <dd className="text-2xl font-bold text-navy-900 tabular-nums">{n}</dd>
              </div>
            ))}
          </dl>
          {skippedLines.length > 0 && (
            <>
              <ul className="grid max-h-80 gap-1.5 overflow-y-auto text-sm">
                {skippedLines.map((s) => (
                  <li key={s.line} className="rounded-lg bg-crimson-50/50 px-3 py-2">
                    <b>Line {s.line}:</b> {s.reason.join(" · ")}
                  </li>
                ))}
              </ul>
              <div>
                <button type="button" className={btn.secondary} onClick={downloadSkipped}>
                  ⬇ Download the rows not imported (with reasons)
                </button>
              </div>
            </>
          )}
          <div className="flex flex-wrap gap-2">
            <Link href={`${base}/questions?sort=updated`} className={btn.primary}>
              See the questions
            </Link>
            <button type="button" className={btn.ghost} onClick={reset}>
              Import another file
            </button>
          </div>
        </Card>
      )}
    </div>
  );
}
