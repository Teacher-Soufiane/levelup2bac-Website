import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { claimCertificate } from "@/app/[locale]/courses/[subjectId]/certificate-actions";

/** On the course page: progress toward the certificate, then "Get my certificate", then "View my certificate". */
export function CertificateBox({
  locale,
  subjectId,
  code,
  done,
  total,
  needed = total,
  progressPct,
  t,
}: {
  locale: string;
  subjectId: string;
  code: string | null;
  done: number;
  total: number;
  /** Activities needed for the certificate (the course's completion rule). */
  needed?: number;
  /** Progress text when fewer than all activities are needed. */
  progressPct?: string;
  t: Dictionary["certificates"];
}) {
  const finished = total > 0 && done >= needed;
  const progressText = needed < total && progressPct ? progressPct.replace("{needed}", String(needed)) : t.progress;
  const pct = needed ? Math.min(100, Math.round((done / needed) * 100)) : 0;
  return (
    <div className="certificate-box mb-8 flex flex-wrap items-center gap-4 rounded-2xl border border-gold-400 bg-gradient-to-r from-gold-100 to-white px-5 py-4" data-finished={finished}>
      <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-crimson-600 shadow-sm ring-1 ring-gold-400">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
          <circle cx="12" cy="9" r="5" />
          <path d="m8.5 13-1.5 8 5-3 5 3-1.5-8" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-navy-900">{code || finished ? t.ready : t.title}</p>
        {code || finished ? (
          <p className="text-sm text-muted">{t.readyLead}</p>
        ) : (
          <>
            <p className="certificate-progress text-sm text-muted">{progressText.replace("{done}", String(done)).replace("{total}", String(total))}</p>
            <div className="mt-2 h-1.5 max-w-xs overflow-hidden rounded-full bg-white ring-1 ring-line">
              <div className="h-full rounded-full bg-crimson-600" style={{ width: `${pct}%` }} />
            </div>
          </>
        )}
      </div>
      {code ? (
        <Link href={`/${locale}/certificates/${code}`} className="view-certificate rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900">
          {t.view}
        </Link>
      ) : finished ? (
        <form action={claimCertificate}>
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="subject_id" value={subjectId} />
          <button className="get-certificate rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-crimson-700">{t.get}</button>
        </form>
      ) : null}
    </div>
  );
}
