import Link from "next/link";
import type { OutlineLesson } from "@/lib/courses";
import { courseImageUrl } from "@/lib/course-page";
import { bunnyFrameUrl } from "@/lib/video/bunny";
import { StorageImage } from "@/components/storage-image";
import { OutlineIcon } from "@/components/activity-icon";

export type OutlineGridLabels = {
  hasImage: string;
  noImage: string;
  hasVideo: string;
  noVideo: string;
  published: string;
  draft: string;
  missingImages: string;
  missingVideos: string;
};

/** Activities that are a video and so should have one. */
const isVideoKind = (l: OutlineLesson) => l.kind === "video" || l.kind === "youtube";
const hasVideo = (l: OutlineLesson) => (l.kind === "video" ? Boolean(l.video_id) : Boolean(l.media_url?.trim()));

/** Counts shown next to a unit's title in grid view. */
export function OutlineGridSummary({ lessons, labels }: { lessons: OutlineLesson[]; labels: OutlineGridLabels }) {
  const noImage = lessons.filter((l) => !l.thumbnail_path).length;
  const noVideo = lessons.filter((l) => isVideoKind(l) && !hasVideo(l)).length;
  if (!noImage && !noVideo) return null;
  return (
    <div className="outline-grid-summary flex flex-wrap gap-2 px-4 pt-3 text-xs font-semibold sm:px-5">
      {noImage > 0 && <span className="rounded-full bg-crimson-50 px-2.5 py-1 text-crimson-700">{labels.missingImages.replace("{n}", String(noImage))}</span>}
      {noVideo > 0 && <span className="rounded-full bg-gold-100 px-2.5 py-1 text-navy-900">{labels.missingVideos.replace("{n}", String(noVideo))}</span>}
    </div>
  );
}

/**
 * A unit's activities as picture cards, so the teacher sees at a glance which
 * ones have a card image and which video activities still have no video.
 */
export function OutlineGrid({ locale, lessons, labels }: { locale: string; lessons: OutlineLesson[]; labels: OutlineGridLabels }) {
  return (
    <ul className="outline-grid grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:p-5 lg:grid-cols-4">
      {lessons.map((l) => {
        const own = courseImageUrl(l.thumbnail_path);
        // What students see when there is no card image: the video's own frame, if any.
        const fallback = !own && l.kind === "video" ? bunnyFrameUrl(l.video_id) : null;
        const shown = own ?? fallback;
        const video = isVideoKind(l) ? hasVideo(l) : null;
        return (
          <li key={l.id} id={`activity-${l.id}`} data-has-image={own ? "1" : "0"} data-has-video={video === null ? "" : video ? "1" : "0"} className="grid-activity scroll-mt-28">
            <Link href={`/${locale}/admin/lessons/${l.id}`} className="group block overflow-hidden rounded-2xl border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-card">
              <div className="relative aspect-video bg-paper-deep">
                {shown ? (
                  <StorageImage src={shown} alt="" fill sizes="(min-width: 1024px) 220px, 45vw" className={`object-cover ${own ? "" : "opacity-50 grayscale"}`} />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <OutlineIcon kind={l.kind} topic={l.shownTopic} size="lg" />
                  </div>
                )}
                <div className="absolute inset-x-1.5 top-1.5 flex flex-wrap gap-1">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold shadow-sm ${own ? "bg-teal-700 text-white" : "bg-crimson-600 text-white"}`}
                    title={own ? labels.hasImage : labels.noImage}
                  >
                    {own ? "✓" : "✗"} {own ? labels.hasImage : labels.noImage}
                  </span>
                  {video !== null && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold shadow-sm ${video ? "bg-navy-800 text-white" : "bg-gold-400 text-navy-950"}`}
                    >
                      {video ? "▶" : "✗"} {video ? labels.hasVideo : labels.noVideo}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2 px-3 py-2">
                <span
                  aria-label={l.is_published ? labels.published : labels.draft}
                  title={l.is_published ? labels.published : labels.draft}
                  className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${l.is_published ? "bg-teal-600" : "bg-muted/40"}`}
                />
                <span className="bidi-plain line-clamp-2 text-sm font-medium text-navy-900 group-hover:underline">{l.title}</span>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
