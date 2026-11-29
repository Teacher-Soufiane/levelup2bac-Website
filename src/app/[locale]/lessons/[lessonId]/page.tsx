import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { formatBytes, getLessonPage } from "@/lib/courses";
import { signedPlayerUrl } from "@/lib/video/bunny";
import { VideoPlayer } from "@/components/video-player";

export async function generateMetadata({ params }: PageProps<"/[locale]/lessons/[lessonId]">): Promise<Metadata> {
  const { lessonId } = await params;
  const page = await getLessonPage(lessonId);
  return { title: page?.lesson.title };
}

function fileBadge(name: string) {
  const ext = name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE";
  return ext;
}

export default async function LessonPage({ params }: PageProps<"/[locale]/lessons/[lessonId]">) {
  const { locale, lessonId } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const page = await getLessonPage(lessonId);
  if (!page) notFound();
  const { lesson, unit, subject, materials, prev, next } = page;
  const t = getDictionary(locale).courses;
  const playerUrl = lesson.video_id ? signedPlayerUrl(lesson.video_id) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <nav className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        <Link href={`/${locale}/dashboard`} className="hover:text-navy-800">
          {t.back}
        </Link>
        <span aria-hidden>/</span>
        <Link href={`/${locale}/courses/${subject.id}`} className="hover:text-navy-800">
          {subject.title}
        </Link>
        <span aria-hidden>/</span>
        <span>{unit.title}</span>
      </nav>

      <h1 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{lesson.title}</h1>
      {lesson.summary && <p className="mt-2 text-lg text-muted">{lesson.summary}</p>}

      {lesson.video_id && (
        <section className="mt-6">
          {playerUrl ? (
            <>
              <VideoPlayer src={playerUrl} title={lesson.title} watermark={profile.email} />
              <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden>
                  <path d="M10 2a4 4 0 0 0-4 4v2H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-1V6a4 4 0 0 0-4-4Zm2 6H8V6a2 2 0 1 1 4 0v2Z" />
                </svg>
                {t.protectedNote}
              </p>
            </>
          ) : (
            <div className="flex aspect-video items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 text-center text-muted">
              {t.videoUnavailable}
            </div>
          )}
        </section>
      )}

      <div className={`mt-8 grid gap-6 ${materials.length ? "lg:grid-cols-[2fr_1fr]" : ""}`}>
        {lesson.body && (
          <article className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.content}</h2>
            <div className="whitespace-pre-line leading-relaxed text-ink" dir="auto">
              {lesson.body}
            </div>
          </article>
        )}
        {materials.length > 0 && (
          <aside className="h-fit rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-card">
            <h2 className="mb-3 text-lg font-semibold text-navy-900">{t.materials}</h2>
            <ul className="space-y-2">
              {materials.map((m) => (
                <li key={m.id}>
                  <a
                    href={`/materials/${m.id}`}
                    className="group flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition hover:border-navy-700 hover:bg-navy-50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-crimson-600 text-[10px] font-bold text-white">
                      {fileBadge(m.file_name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-navy-900">{m.file_name}</span>
                      <span className="text-xs text-muted">{formatBytes(m.size_bytes)}</span>
                    </span>
                    <span className="text-xs font-semibold text-navy-800 opacity-0 transition group-hover:opacity-100">{t.download}</span>
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      <nav className="mt-10 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={`/${locale}/lessons/${prev.id}`} className="rounded-2xl border border-line bg-white px-5 py-4 transition hover:border-navy-700">
            <span className="block text-xs uppercase tracking-wider text-muted">
              <span aria-hidden className="inline-block rtl:rotate-180">←</span> {t.prev}
            </span>
            <span className="mt-1 block truncate font-medium text-navy-900">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/${locale}/lessons/${next.id}`} className="rounded-2xl bg-navy-800 px-5 py-4 text-end text-white transition hover:bg-navy-900">
            <span className="block text-xs uppercase tracking-wider text-white/70">
              {t.next} <span aria-hidden className="inline-block rtl:rotate-180">→</span>
            </span>
            <span className="mt-1 block truncate font-medium">{next.title}</span>
          </Link>
        )}
      </nav>
    </div>
  );
}
