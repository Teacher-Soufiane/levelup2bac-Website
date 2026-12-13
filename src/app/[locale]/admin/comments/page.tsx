import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getAdminComments, type AdminCommentFilter } from "@/lib/comments/data";
import { commentStrings } from "@/lib/comments/strings";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { adminDeleteComment, adminHideComment, adminReplyComment } from "./actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/comments">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: commentStrings(locale).adminTitle } : {};
}

const FILTERS: AdminCommentFilter[] = ["unanswered", "all", "hidden"];

function when(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale === "ar" ? "ar-MA" : locale, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Casablanca",
  });
}

export default async function AdminCommentsPage({ params, searchParams }: PageProps<"/[locale]/admin/comments">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const show: AdminCommentFilter = FILTERS.includes(sp.show as AdminCommentFilter) ? (sp.show as AdminCommentFilter) : "unanswered";
  const t = commentStrings(locale);
  const comments = await getAdminComments(show);
  const tabLabel = { unanswered: t.tabUnanswered, all: t.tabAll, hidden: t.tabHidden };
  const small = "rounded-full px-3 py-1 text-xs font-semibold transition";

  return (
    <div className="admin-comments">
      <h1 className="font-display text-3xl font-semibold text-navy-900">{t.adminTitle}</h1>
      <p className="mt-1 text-muted">{t.adminLead}</p>

      {comments === null ? (
        <p role="alert" className="mt-6 rounded-[var(--radius-card)] border border-gold-400 bg-gold-100 px-5 py-4 text-navy-900">
          ⚠ {t.setupNeeded}
        </p>
      ) : (
        <>
          <nav className="mt-6 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <Link
                key={f}
                href={`/${locale}/admin/comments?show=${f}`}
                aria-current={f === show ? "page" : undefined}
                className={`${small} px-4 py-1.5 text-sm ${f === show ? "bg-navy-800 text-white" : "bg-white text-navy-900 ring-1 ring-line hover:bg-navy-50"}`}
              >
                {tabLabel[f]}
              </Link>
            ))}
          </nav>

          {comments.length === 0 ? (
            <p className="mt-6 rounded-[var(--radius-card)] border border-dashed border-line bg-white px-6 py-10 text-center text-muted">{t.adminEmpty}</p>
          ) : (
            <ul className="mt-6 space-y-4">
              {comments.map((c) => (
                <li key={c.id} className={`rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-card sm:p-5 ${c.is_hidden ? "opacity-70" : ""}`}>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    {c.is_teacher ? (
                      <span className="font-semibold text-crimson-600">{t.teacher}</span>
                    ) : (
                      <Link href={`/${locale}/admin/students/${c.user_id}`} className="font-semibold text-navy-900 hover:underline" dir="auto">
                        {c.author_full_name || c.author_email}
                      </Link>
                    )}
                    <span className="text-xs text-muted">{when(c.created_at, locale)}</span>
                    {c.answered && <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800">✓ {t.answered}</span>}
                    {c.is_hidden && <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[11px] font-semibold text-crimson-700">{t.hiddenBadge}</span>}
                  </div>
                  <Link href={`/${locale}/lessons/${c.lesson_id}#comments`} className="mt-1 block text-xs font-medium text-crimson-600 hover:underline" dir="auto">
                    {c.subject_title} · {c.lesson_title} ↗
                  </Link>
                  <p dir="auto" className="mt-2 whitespace-pre-line break-words text-start leading-relaxed text-ink">
                    {c.body}
                  </p>

                  {c.replies.length > 0 && (
                    <ul className="ms-3 mt-3 space-y-2 border-s-2 border-line ps-3">
                      {c.replies.map((r) => (
                        <li key={r.id} className={`rounded-xl px-3 py-2 ${r.is_teacher ? "bg-gold-100" : "bg-paper"} ${r.is_hidden ? "opacity-60" : ""}`}>
                          <p className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-navy-900" dir="auto">
                              {r.is_teacher ? t.teacher : r.author_full_name}
                            </span>
                            <span className="text-muted">{when(r.created_at, locale)}</span>
                            {r.is_hidden && <span className="text-crimson-700">{t.hiddenBadge}</span>}
                            <span className="ms-auto flex gap-1">
                              <form action={adminHideComment}>
                                <input type="hidden" name="comment_id" value={r.id} />
                                <input type="hidden" name="hidden" value={r.is_hidden ? "0" : "1"} />
                                <button className="font-semibold text-muted hover:text-navy-900">{r.is_hidden ? t.unhide : t.hide}</button>
                              </form>
                              <form action={adminDeleteComment}>
                                <input type="hidden" name="comment_id" value={r.id} />
                                <ConfirmButton message={t.deleteConfirm} className="font-semibold text-muted hover:text-crimson-700">
                                  {t.delete}
                                </ConfirmButton>
                              </form>
                            </span>
                          </p>
                          <p dir="auto" className="mt-0.5 whitespace-pre-line break-words text-start text-sm text-ink">
                            {r.body}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}

                  <form action={adminReplyComment} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-end">
                    <input type="hidden" name="lesson_id" value={c.lesson_id} />
                    <input type="hidden" name="comment_id" value={c.id} />
                    <textarea
                      name="body"
                      required
                      rows={2}
                      maxLength={2000}
                      dir="auto"
                      placeholder={t.replyPlaceholder}
                      className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm text-ink outline-none focus:border-navy-700"
                    />
                    <button className="rounded-full bg-navy-800 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-900">{t.reply}</button>
                  </form>
                  <div className="mt-2 flex gap-2">
                    <form action={adminHideComment}>
                      <input type="hidden" name="comment_id" value={c.id} />
                      <input type="hidden" name="hidden" value={c.is_hidden ? "0" : "1"} />
                      <button className={`${small} bg-paper text-navy-900 hover:bg-navy-50`}>{c.is_hidden ? t.unhide : t.hide}</button>
                    </form>
                    <form action={adminDeleteComment}>
                      <input type="hidden" name="comment_id" value={c.id} />
                      <ConfirmButton message={t.deleteConfirm} className={`${small} bg-crimson-50 text-crimson-700 hover:bg-crimson-50`}>
                        {t.delete}
                      </ConfirmButton>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
