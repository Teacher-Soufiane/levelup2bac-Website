"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { deleteComment, hideComment, postComment, type CommentResult } from "@/app/[locale]/lessons/comment-actions";
import type { LessonComment } from "@/lib/comments/data";
import type { CommentStrings } from "@/lib/comments/strings";

/**
 * Questions and comments under a lesson: students ask, the teacher answers
 * (shown with a "Teacher" badge), one level of answers. The teacher can hide or
 * delete any comment; a student can delete their own.
 */
export function LessonComments({
  lessonId,
  locale,
  initial,
  isAdmin,
  labels,
}: {
  lessonId: string;
  locale: string;
  initial: LessonComment[];
  isAdmin: boolean;
  labels: CommentStrings;
}) {
  const [comments, setComments] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const threads = useMemo(() => {
    const tops = comments.filter((c) => !c.parent_id);
    return tops
      .map((t) => ({ top: t, replies: comments.filter((c) => c.parent_id === t.id) }))
      .reverse(); // newest question first
  }, [comments]);

  function apply(run: () => Promise<CommentResult>, after?: () => void) {
    setError(null);
    start(async () => {
      const res = await run();
      if ("error" in res) {
        setError(res.error === "tooMany" ? labels.tooMany : labels.error);
        return;
      }
      setComments(res.comments);
      after?.();
    });
  }

  return (
    <section id="comments" className="lesson-comments scroll-mt-16 rounded-[var(--radius-card)] border border-line bg-white p-4 shadow-card sm:p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-navy-900">
        <ChatIcon className="h-5 w-5 text-crimson-600" />
        {labels.title}
        {threads.length > 0 && <span className="rounded-full bg-navy-50 px-2 py-0.5 text-xs font-semibold text-navy-800">{threads.length}</span>}
      </h2>
      <p className="mt-1 text-sm text-muted">{labels.lead}</p>

      <Composer
        placeholder={labels.placeholder}
        send={labels.send}
        sending={labels.sending}
        pending={pending && replyTo === null}
        disabled={pending}
        onSend={(text, reset) => apply(() => postComment(lessonId, text, null), reset)}
      />
      <p className="mt-1.5 text-xs text-muted">🔒 {labels.privacy}</p>
      {error && (
        <p role="alert" className="mt-2 rounded-lg bg-crimson-50 px-3 py-2 text-sm text-crimson-700">
          {error}
        </p>
      )}

      {threads.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">{labels.empty}</p>
      ) : (
        <ul className="mt-6 space-y-5">
          {threads.map(({ top, replies }) => (
            <li key={top.id} className="comment-thread">
              <Comment
                c={top}
                locale={locale}
                labels={labels}
                isAdmin={isAdmin}
                busy={pending}
                onReply={() => setReplyTo(replyTo === top.id ? null : top.id)}
                onDelete={() => apply(() => deleteComment(lessonId, top.id))}
                onHide={() => apply(() => hideComment(lessonId, top.id, !top.is_hidden))}
              />
              {(replies.length > 0 || replyTo === top.id) && (
                <div className="ms-5 mt-3 space-y-3 border-s-2 border-line ps-3 sm:ms-12 sm:ps-4">
                  {replies.map((r) => (
                    <Comment
                      key={r.id}
                      c={r}
                      locale={locale}
                      labels={labels}
                      isAdmin={isAdmin}
                      busy={pending}
                      small
                      onReply={() => setReplyTo(top.id)}
                      onDelete={() => apply(() => deleteComment(lessonId, r.id))}
                      onHide={() => apply(() => hideComment(lessonId, r.id, !r.is_hidden))}
                    />
                  ))}
                  {replyTo === top.id && (
                    <Composer
                      autoFocus
                      small
                      placeholder={labels.replyPlaceholder}
                      send={labels.reply}
                      sending={labels.sending}
                      cancel={labels.cancel}
                      onCancel={() => setReplyTo(null)}
                      pending={pending}
                      disabled={pending}
                      onSend={(text, reset) =>
                        apply(
                          () => postComment(lessonId, text, top.id),
                          () => {
                            reset();
                            setReplyTo(null);
                          },
                        )
                      }
                    />
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Comment({
  c,
  locale,
  labels,
  isAdmin,
  busy,
  small = false,
  onReply,
  onDelete,
  onHide,
}: {
  c: LessonComment;
  locale: string;
  labels: CommentStrings;
  isAdmin: boolean;
  busy: boolean;
  small?: boolean;
  onReply: () => void;
  onDelete: () => void;
  onHide: () => void;
}) {
  const name = c.is_mine ? labels.you : c.is_teacher ? (c.author_name ?? labels.teacher) : (c.author_name ?? labels.student);
  const action = "rounded-md px-1.5 py-0.5 text-xs font-semibold text-muted transition hover:bg-paper hover:text-navy-900 disabled:opacity-50";
  return (
    <div className={`comment flex gap-3 ${c.is_hidden ? "opacity-60" : ""}`} data-teacher={c.is_teacher ? "" : undefined}>
      <span
        aria-hidden
        className={`flex shrink-0 items-center justify-center rounded-full font-bold ${small ? "h-8 w-8 text-sm" : "h-9 w-9"} ${
          c.is_teacher ? "bg-crimson-600 text-white" : "bg-navy-100 text-navy-800"
        }`}
      >
        {c.is_teacher ? "🎓" : (c.author_name ?? labels.student).slice(0, 1).toUpperCase()}
      </span>
      <div className="min-w-0 flex-1">
        <div className={`rounded-2xl px-3.5 py-2.5 ${c.is_teacher ? "bg-gold-100 ring-1 ring-gold-400/60" : "bg-paper"}`}>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
            <span className="font-semibold text-navy-900" dir="auto">
              {name}
            </span>
            {c.is_teacher && <span className="rounded-full bg-crimson-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">✓ {labels.teacher}</span>}
            <time dateTime={c.created_at} className="text-xs text-muted">
              <Ago iso={c.created_at} locale={locale} />
            </time>
            {c.is_hidden && <span className="rounded-full bg-crimson-50 px-2 py-0.5 text-[10px] font-semibold text-crimson-700">{labels.hiddenBadge}</span>}
          </p>
          <p dir="auto" className="mt-1 whitespace-pre-line break-words text-start leading-relaxed text-ink">
            {c.body}
          </p>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-1 ps-1">
          <button type="button" className={action} onClick={onReply} disabled={busy}>
            {labels.reply}
          </button>
          {isAdmin && (
            <button type="button" className={action} onClick={onHide} disabled={busy}>
              {c.is_hidden ? labels.unhide : labels.hide}
            </button>
          )}
          {(isAdmin || c.is_mine) && (
            <button
              type="button"
              className={`${action} hover:!text-crimson-700`}
              disabled={busy}
              onClick={() => {
                if (window.confirm(labels.deleteConfirm)) onDelete();
              }}
            >
              {labels.delete}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Composer({
  placeholder,
  send,
  sending,
  cancel,
  onCancel,
  pending,
  disabled,
  autoFocus,
  small,
  onSend,
}: {
  placeholder: string;
  send: string;
  sending: string;
  cancel?: string;
  onCancel?: () => void;
  pending: boolean;
  disabled: boolean;
  autoFocus?: boolean;
  small?: boolean;
  onSend: (text: string, reset: () => void) => void;
}) {
  const [text, setText] = useState("");
  const ready = text.trim().length > 0 && !disabled;
  return (
    <form
      className="comment-form mt-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (ready) onSend(text, () => setText(""));
      }}
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        maxLength={2000}
        rows={small ? 2 : 3}
        dir="auto"
        autoFocus={autoFocus}
        className="block w-full resize-y rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-navy-700 focus:ring-2 focus:ring-navy-100"
      />
      <div className="mt-2 flex items-center justify-end gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm font-semibold text-muted hover:text-navy-900">
            {cancel}
          </button>
        )}
        <button
          type="submit"
          disabled={!ready}
          className="inline-flex items-center gap-1.5 rounded-full bg-navy-800 px-5 py-2 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:opacity-40"
        >
          {pending ? sending : send}
        </button>
      </div>
    </form>
  );
}

/** "3 min ago" in the page's language; filled in after load so server and browser agree. */
function Ago({ iso, locale }: { iso: string; locale: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const secs = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
    const abs = Math.abs(secs);
    const out =
      abs < 60
        ? rtf.format(secs, "second")
        : abs < 3600
          ? rtf.format(Math.round(secs / 60), "minute")
          : abs < 86400
            ? rtf.format(Math.round(secs / 3600), "hour")
            : abs < 86400 * 30
              ? rtf.format(Math.round(secs / 86400), "day")
              : new Date(iso).toLocaleDateString(locale);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- time depends on the browser clock
    setText(out);
  }, [iso, locale]);
  return <>{text}</>;
}

export function ChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
      <path d="M8.5 10.5h7M8.5 13.5h4" />
    </svg>
  );
}
