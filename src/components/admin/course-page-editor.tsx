"use client";

import { shrinkImage } from "@/lib/shrink-image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { createClient } from "@/lib/supabase/client";
import { saveCoursePage, setLessonThumbnail } from "@/app/[locale]/admin/actions";
import {
  IMAGE_ACCEPT,
  IMAGE_BUCKET,
  MAX_IMAGE_BYTES,
  SECTION_TYPES,
  SPACER_HEIGHT,
  addSection,
  courseImageUrl,
  newImagePath,
  type PageSection,
  type SectionType,
} from "@/lib/course-page";
import type { ActivityKind, Topic } from "@/lib/activities";
import { OutlineIcon } from "@/components/activity-icon";

type Labels = Dictionary["coursePage"];
export type EditorUnit = {
  id: string;
  title: string;
  lessons: { id: string; title: string; kind: ActivityKind; shownTopic: Exclude<Topic, "general"> | null; thumbnail_path: string | null }[];
};

const card = "rounded-[var(--radius-card)] border border-line bg-white shadow-card";
const smallBtn = "inline-flex h-8 items-center justify-center rounded-full px-3 text-sm font-medium text-navy-800 ring-1 ring-line transition hover:bg-paper disabled:opacity-40";

const SECTION_ICON: Record<SectionType, string> = {
  banner: "M4 5h16v14H4zM4 15l4.5-4.5 4 4L15 12l5 5M15.5 8.5h.01",
  hero: "M5 6h14M5 11h9M5 16h12",
  text: "M6 5h12M12 5v14M9 19h6",
  units: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  spacer: "M4 4h16M4 20h16M12 7v10M9 9.5 12 7l3 2.5M9 14.5l3 2.5 3-2.5",
};

function Icon({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={d} />
    </svg>
  );
}

export async function uploadImage(subjectId: string, prefix: string, original: File) {
  // Banners fill the page width; cards are small, so they get a smaller copy.
  const file = prefix === "banner" ? await shrinkImage(original, 2400, 2400) : await shrinkImage(original, 1280, 1280);
  const path = newImagePath(subjectId, prefix, file);
  // Every upload gets a new random name, so browsers may keep it for a year.
  const { error } = await createClient().storage.from(IMAGE_BUCKET).upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
  if (error) throw error;
  return path;
}

/**
 * Course page editor: the teacher adds, orders and fills sections (banner, title,
 * text, units) and gives each activity a picture for the card grid.
 */
export function CoursePageEditor({
  locale,
  subjectId,
  initial,
  units,
  labels,
}: {
  locale: string;
  subjectId: string;
  initial: PageSection[];
  units: EditorUnit[];
  labels: Labels;
}) {
  const [sections, setSections] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function change(next: PageSection[]) {
    setSections(next);
    setDirty(true);
    setNote(null);
  }
  const update = (id: string, patch: Partial<PageSection>) => change(sections.map((s) => (s.id === id ? ({ ...s, ...patch } as PageSection) : s)));
  const move = (i: number, d: -1 | 1) => {
    const next = [...sections];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    change(next);
  };

  async function save() {
    setSaving(true);
    const res = await saveCoursePage({ locale, subjectId, sections });
    setSaving(false);
    if (res.error) setNote({ ok: false, text: res.error });
    else {
      setDirty(false);
      setNote({ ok: true, text: labels.saved });
    }
  }

  return (
    <div className="mt-6 grid gap-8 pb-24">
      <section aria-labelledby="sections-title">
        <h2 id="sections-title" className="sr-only">
          {labels.title}
        </h2>
        {sections.length === 0 && <p className={`${card} px-5 py-8 text-center text-muted`}>{labels.empty}</p>}
        <ol className="grid gap-4">
          {sections.map((section, i) => (
            <li key={section.id} className={`${card} page-section overflow-hidden`} data-section={section.type}>
              <div className="flex flex-wrap items-center gap-2 border-b border-line bg-paper/60 px-4 py-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy-800 text-white">
                  <Icon d={SECTION_ICON[section.type]} className="h-4 w-4" />
                </span>
                <span className="font-semibold text-navy-900">{labels.types[section.type]}</span>
                <span className="ms-auto flex gap-1.5">
                  <button type="button" className={`${smallBtn} section-up`} disabled={i === 0 || (section.type !== "banner" && sections[i - 1].type === "banner")} onClick={() => move(i, -1)} title={labels.moveUp}>
                    <span aria-hidden>↑</span>
                    <span className="sr-only">{labels.moveUp}</span>
                  </button>
                  <button type="button" className={`${smallBtn} section-down`} disabled={i === sections.length - 1 || (section.type === "banner" && sections[i + 1].type !== "banner")} onClick={() => move(i, 1)} title={labels.moveDown}>
                    <span aria-hidden>↓</span>
                    <span className="sr-only">{labels.moveDown}</span>
                  </button>
                  <button
                    type="button"
                    className={`${smallBtn} section-remove text-crimson-700`}
                    onClick={() => change(sections.filter((s) => s.id !== section.id))}
                    title={labels.remove}
                  >
                    <span aria-hidden>✕</span>
                    <span className="sr-only">{labels.remove}</span>
                  </button>
                </span>
              </div>
              <div className="p-4 sm:p-5">
                {section.type === "banner" && <BannerFields section={section} subjectId={subjectId} labels={labels} onChange={(p) => update(section.id, p)} />}
                {section.type === "hero" && <p className="text-sm text-muted">{labels.hints.hero}</p>}
                {section.type === "spacer" && (
                  <fieldset className="flex flex-wrap items-center gap-2 text-sm">
                    <legend className="sr-only">{labels.spacerSize}</legend>
                    <span className="me-1 font-medium text-navy-900">{labels.spacerSize}</span>
                    {(["sm", "md", "lg"] as const).map((size) => (
                      <label
                        key={size}
                        className={`spacer-size cursor-pointer rounded-full px-4 py-1.5 font-medium ring-1 transition ${section.size === size ? "bg-navy-800 text-white ring-navy-800" : "text-navy-800 ring-line hover:bg-paper"}`}
                      >
                        <input type="radio" className="sr-only" name={`spacer-${section.id}`} value={size} checked={section.size === size} onChange={() => update(section.id, { size })} />
                        {labels.sizes[size]}
                      </label>
                    ))}
                    <span aria-hidden className="ms-2 w-16 rounded border border-dashed border-navy-700/30 bg-paper" style={{ height: SPACER_HEIGHT[section.size] / 2 }} />
                  </fieldset>
                )}
                {section.type === "text" && (
                  <div className="grid gap-3">
                    <label className="grid gap-1 text-sm font-medium text-navy-900">
                      {labels.heading}
                      <input
                        className="text-heading rounded-xl border border-line px-3 py-2 font-normal"
                        value={section.title}
                        maxLength={200}
                        dir="auto"
                        onChange={(e) => update(section.id, { title: e.target.value })}
                      />
                    </label>
                    <label className="grid gap-1 text-sm font-medium text-navy-900">
                      {labels.body}
                      <textarea
                        className="text-body min-h-28 rounded-xl border border-line px-3 py-2 font-normal"
                        value={section.body}
                        maxLength={5000}
                        dir="auto"
                        onChange={(e) => update(section.id, { body: e.target.value })}
                      />
                    </label>
                  </div>
                )}
                {section.type === "units" && (
                  <fieldset className="flex flex-wrap items-center gap-2 text-sm">
                    <legend className="sr-only">{labels.display}</legend>
                    <span className="me-1 font-medium text-navy-900">{labels.display}</span>
                    {(["grid", "list"] as const).map((d) => (
                      <label
                        key={d}
                        className={`units-display cursor-pointer rounded-full px-4 py-1.5 font-medium ring-1 transition ${section.display === d ? "bg-navy-800 text-white ring-navy-800" : "text-navy-800 ring-line hover:bg-paper"}`}
                      >
                        <input type="radio" className="sr-only" name={`display-${section.id}`} value={d} checked={section.display === d} onChange={() => update(section.id, { display: d })} />
                        {labels[d]}
                      </label>
                    ))}
                  </fieldset>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5">
          <p className="text-sm font-semibold text-navy-900">{labels.addSection}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {SECTION_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                data-add={type}
                onClick={() => change(addSection(sections, type))}
                className="add-section flex items-start gap-3 rounded-2xl border border-dashed border-navy-700/30 bg-white p-3 text-start transition hover:border-navy-700 hover:bg-paper"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold-100 text-navy-900">
                  <Icon d={SECTION_ICON[type]} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-navy-900">+ {labels.types[type]}</span>
                  <span className="block text-xs text-muted">{labels.hints[type]}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <ThumbnailPanel locale={locale} subjectId={subjectId} units={units} labels={labels} />

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <span role="status" className={`text-sm ${note ? (note.ok ? "page-saved text-teal-700" : "text-crimson-700") : "text-muted"}`}>
            {note ? note.text : dirty ? labels.unsaved : ""}
          </span>
          <Link href={`/${locale}/courses/${subjectId}`} className={`${smallBtn} ms-auto h-10 px-4`}>
            {labels.view}
          </Link>
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="save-page h-10 rounded-full bg-crimson-600 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-crimson-700 disabled:opacity-50"
          >
            {saving ? labels.saving : labels.save}
          </button>
        </div>
      </div>
    </div>
  );
}

function BannerFields({
  section,
  subjectId,
  labels,
  onChange,
}: {
  section: Extract<PageSection, { type: "banner" }>;
  subjectId: string;
  labels: Labels;
  onChange: (p: Partial<PageSection>) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = courseImageUrl(section.image);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(labels.tooBig);
    setError(null);
    setBusy(true);
    try {
      onChange({ image: await uploadImage(subjectId, "banner", file) });
    } catch {
      setError(labels.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-2xl bg-paper ring-1 ring-line">
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element -- uploaded image of any size, served by storage
          <img src={url} alt="" className="banner-preview block max-h-72 w-full object-cover" />
        ) : (
          <div className="flex aspect-[3/1] items-center justify-center text-sm text-muted">{labels.noImage}</div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input ref={input} type="file" accept={IMAGE_ACCEPT} className="sr-only" id={`banner-${section.id}`} onChange={pick} disabled={busy} />
        <label
          htmlFor={`banner-${section.id}`}
          className={`banner-upload inline-flex cursor-pointer items-center gap-2 rounded-full bg-navy-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-navy-900 ${busy ? "pointer-events-none opacity-60" : ""}`}
        >
          {busy ? labels.uploading : url ? labels.changeImage : labels.uploadImage}
        </label>
        {url && (
          <button type="button" className={smallBtn} onClick={() => onChange({ image: null })}>
            {labels.removeImage}
          </button>
        )}
        <span className="text-xs text-muted">{labels.imageHint}</span>
      </div>
      {error && <p className="text-sm text-crimson-700">{error}</p>}
      <label className="grid gap-1 text-sm font-medium text-navy-900">
        {labels.alt}
        <input className="rounded-xl border border-line px-3 py-2 font-normal" value={section.alt} maxLength={200} dir="auto" onChange={(e) => onChange({ alt: e.target.value })} />
      </label>
    </div>
  );
}

function ThumbnailPanel({ locale, subjectId, units, labels }: { locale: string; subjectId: string; units: EditorUnit[]; labels: Labels }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick(lessonId: string, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) return setError(labels.tooBig);
    setError(null);
    setBusy(lessonId);
    try {
      const path = await uploadImage(subjectId, "card", file);
      const res = await setLessonThumbnail({ locale, lessonId, path });
      if (res.error) throw new Error(res.error);
      router.refresh();
    } catch {
      setError(labels.failed);
    } finally {
      setBusy(null);
    }
  }

  async function clear(lessonId: string) {
    setBusy(lessonId);
    await setLessonThumbnail({ locale, lessonId, path: null });
    setBusy(null);
    router.refresh();
  }

  return (
    <section aria-labelledby="pictures-title" className={`${card} p-4 sm:p-6`}>
      <h2 id="pictures-title" className="font-display text-2xl font-semibold text-navy-900">
        {labels.pictures}
      </h2>
      <p className="mt-1 text-sm text-muted">{labels.picturesLead}</p>
      {error && (
        <p role="alert" className="mt-3 text-sm text-crimson-700">
          {error}
        </p>
      )}
      {units.map((unit) => (
        <div key={unit.id} className="mt-6">
          <h3 className="font-semibold text-navy-900">{unit.title}</h3>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {unit.lessons.map((l) => {
              const url = courseImageUrl(l.thumbnail_path);
              const inputId = `thumb-${l.id}`;
              return (
                <li key={l.id} className="thumb-card group" data-lesson={l.id}>
                  <input type="file" accept={IMAGE_ACCEPT} id={inputId} className="sr-only" onChange={(e) => pick(l.id, e)} disabled={busy === l.id} />
                  <label htmlFor={inputId} className="relative block aspect-video cursor-pointer overflow-hidden rounded-xl bg-paper ring-1 ring-line transition hover:ring-2 hover:ring-navy-700">
                    {url ? (
                      // eslint-disable-next-line @next/next/no-img-element -- uploaded image of any size, served by storage
                      <img src={url} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full flex-col items-center justify-center gap-1.5 text-xs font-medium text-muted">
                        <OutlineIcon kind={l.kind} topic={l.shownTopic} size="sm" />+ {labels.addPicture}
                      </span>
                    )}
                    {busy === l.id && <span className="absolute inset-0 flex items-center justify-center bg-white/80 text-xs font-semibold text-navy-900">{labels.uploading}</span>}
                    {url && busy !== l.id && (
                      <span className="absolute inset-x-0 bottom-0 bg-navy-950/70 py-1 text-center text-xs font-semibold text-white opacity-0 transition group-hover:opacity-100">
                        {labels.changePicture}
                      </span>
                    )}
                  </label>
                  <div className="mt-1 flex items-start gap-1">
                    <span className="min-w-0 flex-1 truncate text-xs text-navy-900" dir="auto" title={l.title}>
                      {l.title}
                    </span>
                    {url && (
                      <button type="button" className="thumb-remove shrink-0 text-xs text-crimson-700 hover:underline" onClick={() => clear(l.id)} disabled={busy === l.id}>
                        {labels.removePicture}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
