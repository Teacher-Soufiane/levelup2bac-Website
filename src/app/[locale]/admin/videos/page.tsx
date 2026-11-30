import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { createClient } from "@/lib/supabase/server";
import { formatClock } from "@/lib/activities";
import { bunnyLibraryId, bunnyProblem, hasBunnyThumbnails, isBunnyTokenAuthOn, isBunnyConfigured, isBunnyUploadConfigured, listBunnyVideos } from "@/lib/video/bunny";
import { ActionForm } from "@/components/admin/action-form";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { LibraryUpload } from "@/components/admin/library-upload";
import { ThumbnailButton } from "@/components/admin/thumbnail-button";
import { inputClass } from "@/components/admin/controls";
import { deleteLibraryVideo, renameLibraryVideo } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/videos">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).videoLibrary.title } : {};
}

const PER_PAGE = 24;

function size(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(bytes >= 100 * 1024 ** 2 ? 0 : 1)} MB`;
  return bytes ? `${Math.max(1, Math.round(bytes / 1024))} KB` : "";
}

export default async function VideoLibraryPage({ params, searchParams }: PageProps<"/[locale]/admin/videos">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 100) : "";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : 1) || 1);
  const dict = getDictionary(locale);
  const t = dict.videoLibrary;

  const result = isBunnyUploadConfigured ? await listBunnyVideos({ page, perPage: PER_PAGE, search: q }) : null;
  const problem = isBunnyUploadConfigured && !result ? await bunnyProblem() : null;
  const items = result?.items ?? [];
  const pages = result ? Math.max(1, Math.ceil(result.total / PER_PAGE)) : 1;

  // Which activities use each video.
  const used = new Map<string, { id: string; title: string; course: string }[]>();
  if (items.length) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("lessons")
      .select("id, title, video_id, units(subjects(title))")
      .in(
        "video_id",
        items.map((v) => v.id),
      );
    for (const l of (data ?? []) as unknown as { id: string; title: string; video_id: string; units: { subjects: { title: string } | null } | null }[]) {
      const list = used.get(l.video_id) ?? [];
      list.push({ id: l.id, title: l.title, course: l.units?.subjects?.title ?? "" });
      used.set(l.video_id, list);
    }
  }
  const href = (p: number) => `/${locale}/admin/videos?${new URLSearchParams({ ...(q ? { q } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
          <p className="mt-1 max-w-2xl text-muted">{t.lead}</p>
        </div>
        {result && (
          <p className="video-count rounded-full bg-white px-3 py-1 text-sm font-semibold text-navy-900 ring-1 ring-line">
            <bdi>{result.total}</bdi> {t.count}
          </p>
        )}
      </div>

      {!isBunnyConfigured ? (
        <p className="mt-6 rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{dict.adminCourses.videoNotConfigured}</p>
      ) : !isBunnyUploadConfigured ? (
        <p className="mt-6 rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{dict.videoUpload.notConfigured}</p>
      ) : (
        <>
          <div className="mt-6">
            <LibraryUpload locale={locale} labels={dict.videoUpload} />
          </div>

          <form className="mt-6 flex flex-wrap gap-2" role="search">
            <input type="search" name="q" defaultValue={q} placeholder={t.search} aria-label={t.search} className={`${inputClass} min-w-0 flex-1`} />
            <button className="rounded-full bg-navy-800 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-900">{t.searchButton}</button>
            {q && (
              <Link href={`/${locale}/admin/videos`} className="rounded-full px-4 py-2 text-sm font-medium text-navy-800 ring-1 ring-line hover:bg-white">
                {t.clear}
              </Link>
            )}
          </form>

          {!isBunnyTokenAuthOn && <p className="no-token-key mt-4 rounded-xl bg-gold-100 px-4 py-3 text-sm text-navy-900">{t.noTokenKey}</p>}

          {!hasBunnyThumbnails && items.length > 0 && <p className="mt-4 text-xs text-muted">{t.noThumbnails}</p>}

          {!result ? (
            <p role="alert" className="mt-6 rounded-xl bg-crimson-50 px-4 py-3 text-sm text-crimson-700">
              {problem === "key" ? t.badKey.replace("{id}", bunnyLibraryId) : problem === "library" ? t.badLibrary.replace("{id}", bunnyLibraryId) : t.unreachable}
            </p>
          ) : items.length === 0 ? (
            <p className="mt-6 rounded-[var(--radius-card)] border border-dashed border-line bg-white px-5 py-10 text-center text-muted">{q ? t.noResults : t.empty}</p>
          ) : (
            <ul className="video-grid mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((v) => {
                const uses = used.get(v.id) ?? [];
                return (
                  <li key={v.id} data-video={v.id} className="library-video flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
                    <div className="relative aspect-video bg-navy-900">
                      {v.thumbnail ? (
                        // eslint-disable-next-line @next/next/no-img-element -- Bunny CDN thumbnail
                        <img src={v.thumbnail} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                      ) : (
                        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_75%_15%,rgba(255,255,255,0.22),transparent_55%)]" />
                      )}
                      <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/85 text-navy-900 shadow">
                          <svg viewBox="0 0 20 20" fill="currentColor" className="ms-0.5 h-5 w-5">
                            <path d="M6 4.5v11l9-5.5z" />
                          </svg>
                        </span>
                      </span>
                      {v.bytes > 0 && (
                        <span className="video-size absolute bottom-2 start-2 rounded-md bg-navy-950/75 px-2 py-0.5 text-xs font-semibold text-white">
                          <bdi dir="ltr">{size(v.bytes)}</bdi>
                        </span>
                      )}
                      {v.seconds ? (
                        <span className="video-length absolute bottom-2 end-2 rounded-md bg-navy-950/75 px-2 py-0.5 text-xs font-semibold text-white">
                          <bdi dir="ltr">{formatClock(v.seconds)}</bdi>
                        </span>
                      ) : null}
                      {v.state !== "ready" && (
                        <span
                          data-state={v.state}
                          className={`video-state absolute start-2 top-2 rounded-full px-2.5 py-0.5 text-xs font-semibold ${v.state === "failed" ? "bg-crimson-600 text-white" : "bg-gold-400 text-navy-950"}`}
                        >
                          {t.states[v.state]}
                          {v.state === "processing" && v.progress > 0 ? ` ${v.progress} %` : ""}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <ActionForm action={renameLibraryVideo} savedLabel={t.saved}>
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={v.id} />
                        <div className="flex gap-1.5">
                          <input
                            name="title"
                            defaultValue={v.title}
                            maxLength={200}
                            required
                            aria-label={t.rename}
                            dir="auto"
                            className="video-title min-w-0 flex-1 rounded-lg border border-transparent px-2 py-1 font-semibold text-navy-900 outline-none hover:border-line focus:border-navy-700"
                          />
                          <button title={t.save} className="rounded-lg px-2 text-sm font-semibold text-navy-800 ring-1 ring-line hover:bg-paper">
                            ✓<span className="sr-only">{t.save}</span>
                          </button>
                        </div>
                      </ActionForm>
                      <div className="text-xs">
                        {uses.length ? (
                          <>
                            <p className="font-semibold uppercase tracking-wider text-muted">{t.usedIn}</p>
                            <ul className="mt-1 space-y-0.5">
                              {uses.map((u) => (
                                <li key={u.id}>
                                  <Link href={`/${locale}/admin/lessons/${u.id}`} className="video-use text-navy-800 hover:underline" dir="auto">
                                    {u.course ? `${u.course} · ` : ""}
                                    {u.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </>
                        ) : (
                          <p className="text-muted">{t.unused}</p>
                        )}
                      </div>
                      <ThumbnailButton locale={locale} videoId={v.id} labels={t} />
                      <form action={deleteLibraryVideo} className="mt-auto">
                        <input type="hidden" name="locale" value={locale} />
                        <input type="hidden" name="id" value={v.id} />
                        <ConfirmButton message={uses.length ? t.confirmDeleteUsed : t.confirmDelete} className="delete-video text-sm font-medium text-crimson-700 hover:underline">
                          {t.delete}
                        </ConfirmButton>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {pages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-3 text-sm" aria-label={t.page}>
              {page > 1 ? (
                <Link href={href(page - 1)} className="rounded-full px-4 py-2 font-medium text-navy-800 ring-1 ring-line hover:bg-white">
                  {t.previous}
                </Link>
              ) : null}
              <span className="text-muted">
                {t.page} <bdi>{page}</bdi> / <bdi>{pages}</bdi>
              </span>
              {page < pages ? (
                <Link href={href(page + 1)} className="video-next-page rounded-full px-4 py-2 font-medium text-navy-800 ring-1 ring-line hover:bg-white">
                  {t.next}
                </Link>
              ) : null}
            </nav>
          )}
        </>
      )}
    </>
  );
}
