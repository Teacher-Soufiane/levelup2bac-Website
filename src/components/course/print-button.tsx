"use client";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="print-certificate rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900">
      {label}
    </button>
  );
}
