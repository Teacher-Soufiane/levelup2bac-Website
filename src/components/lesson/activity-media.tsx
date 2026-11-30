import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { Lesson, Material } from "@/lib/courses";
import { primaryMaterial } from "@/lib/activities";
import { createClient } from "@/lib/supabase/server";

const frame = "relative overflow-hidden rounded-2xl border border-line bg-navy-950 shadow-card";

/**
 * The main content of YouTube, audio, PDF, presentation and embed activities.
 * Files stay in private storage: the page gets short-lived signed links.
 */
export async function ActivityMedia({ lesson, materials, dict, fill = false }: { lesson: Lesson; materials: Material[]; dict: Dictionary; fill?: boolean }) {
  const ta = dict.activities;
  const kind = lesson.kind;

  if (kind === "youtube" && lesson.media_url) {
    return (
      <div className={frame} style={{ aspectRatio: "16 / 9" }}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(lesson.media_url)}?rel=0&modestbranding=1`}
          title={lesson.title}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  if (kind === "embed" && lesson.media_url && fill) {
    return (
      <iframe
        src={lesson.media_url}
        title={lesson.title}
        className="activity-embed block h-full w-full border-0 bg-white"
        sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
        allow="fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  if (kind === "embed" && lesson.media_url) {
    return (
      <div className={`${frame} bg-white`} style={{ height: "min(80vh, 760px)" }}>
        <iframe
          src={lesson.media_url}
          title={lesson.title}
          className="activity-embed absolute inset-0 h-full w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation"
          allow="fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  const file = primaryMaterial(kind, materials);

  if (kind === "audio") {
    const src = file ? `/materials/${file.id}?inline=1` : lesson.media_url;
    if (!src) return <Missing text={ta.noFileYet} />;
    return (
      <div className="flex items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:p-5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-800 text-white" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-6 w-6">
            <path d="M9 18V6l10-2v12M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3Zm10-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3Z" />
          </svg>
        </span>
        <audio controls preload="metadata" src={src} className="activity-audio w-full" controlsList="nodownload">
          <a href={src}>{ta.openFile}</a>
        </audio>
      </div>
    );
  }

  if (kind === "pdf" && fill && file) {
    return <iframe src={`/materials/${file.id}?inline=1#view=FitH`} title={file.file_name} className="activity-pdf block h-full w-full border-0 bg-paper-deep" />;
  }

  if (kind === "pdf") {
    if (!file) return <Missing text={ta.noFileYet} />;
    return (
      <div>
        <div className={`${frame} bg-paper-deep`} style={{ height: "min(85vh, 900px)" }}>
          <iframe src={`/materials/${file.id}?inline=1#view=FitH`} title={file.file_name} className="activity-pdf absolute inset-0 h-full w-full border-0" />
        </div>
        <p className="mt-2 text-sm">
          <a href={`/materials/${file.id}?inline=1`} target="_blank" rel="noopener" className="font-semibold text-navy-800 hover:underline">
            {ta.openFile} ↗
          </a>
        </p>
      </div>
    );
  }

  if (kind === "presentation") {
    if (!file) return <Missing text={ta.noFileYet} />;
    // Microsoft's viewer fetches the file from a signed link that expires after an hour.
    const supabase = await createClient();
    const { data } = await supabase.storage.from("materials").createSignedUrl(file.storage_path, 3600);
    if (!data?.signedUrl) return <Missing text={ta.noFileYet} />;
    const viewer = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(data.signedUrl)}`;
    if (fill) return <iframe src={viewer} title={file.file_name} className="activity-presentation block h-full w-full border-0 bg-white" allowFullScreen />;
    return (
      <div className={`${frame} bg-white`} style={{ aspectRatio: "16 / 10" }}>
        <iframe
          src={viewer}
          title={file.file_name}
          className="activity-presentation absolute inset-0 h-full w-full border-0"
          allowFullScreen
        />
      </div>
    );
  }

  return null;
}

function Missing({ text }: { text: string }) {
  return <div className="rounded-2xl border border-dashed border-line bg-white px-6 py-10 text-center text-muted">{text}</div>;
}
