import { supabaseUrl } from "./supabase/env";

/**
 * The course landing page is a list of sections the teacher arranges in the
 * admin: the coloured title block, banner images, text blocks, and the units
 * (as a list or as a grid of picture cards). Client-safe.
 */
export type HeroSection = { id: string; type: "hero" };
export type BannerSection = { id: string; type: "banner"; image: string | null; alt: string };
export type TextSection = { id: string; type: "text"; title: string; body: string };
export type UnitsSection = { id: string; type: "units"; display: "grid" | "list" };
export type SpacerSection = { id: string; type: "spacer"; size: SpacerSize };
export type SpacerSize = "sm" | "md" | "lg";
export type PageSection = HeroSection | BannerSection | TextSection | UnitsSection | SpacerSection;
/** Empty space a spacer adds, in pixels. */
export const SPACER_HEIGHT: Record<SpacerSize, number> = { sm: 24, md: 56, lg: 112 };
export type SectionType = PageSection["type"];

export const SECTION_TYPES: SectionType[] = ["banner", "hero", "text", "units", "spacer"];
export const IMAGE_BUCKET = "course-images";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const MAX_SECTIONS = 30;

export function newSectionId() {
  return Math.random().toString(36).slice(2, 10);
}

export function newSection(type: SectionType): PageSection {
  const id = newSectionId();
  switch (type) {
    case "banner":
      return { id, type, image: null, alt: "" };
    case "text":
      return { id, type, title: "", body: "" };
    case "spacer":
      return { id, type, size: "md" };
    case "units":
      return { id, type, display: "grid" };
    default:
      return { id, type: "hero" };
  }
}

/** The page a course has before the teacher edits it. */
export function defaultSections(): PageSection[] {
  return [
    { id: "hero", type: "hero" },
    { id: "units", type: "units", display: "grid" },
  ];
}

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * Cleans untrusted section data (from the database or a form). Unknown types are
 * dropped; a banner image must live in this course's folder of the image bucket.
 */
export function parseSections(raw: unknown, subjectId: string): PageSection[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: PageSection[] = [];
  for (const item of raw.slice(0, MAX_SECTIONS)) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    let id = s(r.id, 20).replace(/[^\w-]/g, "") || newSectionId();
    if (seen.has(id)) id = newSectionId();
    seen.add(id);
    if (r.type === "hero") out.push({ id, type: "hero" });
    else if (r.type === "banner") {
      const image = s(r.image, 300);
      out.push({ id, type: "banner", image: isCourseImagePath(image, subjectId) ? image : null, alt: s(r.alt, 200) });
    } else if (r.type === "text") out.push({ id, type: "text", title: s(r.title, 200), body: s(r.body, 5000) });
    else if (r.type === "units") out.push({ id, type: "units", display: r.display === "list" ? "list" : "grid" });
    else if (r.type === "spacer") out.push({ id, type: "spacer", size: r.size === "sm" || r.size === "lg" ? r.size : "md" });
  }
  return bannersFirst(out);
}

/** Banners always sit at the top of the page, in their own order. */
export function bannersFirst(sections: PageSection[]) {
  return [...sections.filter((x) => x.type === "banner"), ...sections.filter((x) => x.type !== "banner")];
}

/** Adds a section where it belongs: a banner after the other banners, anything else at the end. */
export function addSection(sections: PageSection[], type: SectionType) {
  return bannersFirst([...sections, newSection(type)]);
}

/** A path inside this course's folder of the image bucket. */
export function isCourseImagePath(path: string, subjectId: string) {
  return path.startsWith(`${subjectId}/`) && !path.includes("..") && /^[\w./-]+$/.test(path);
}

/** Public address of an image in the course image bucket. */
export function courseImageUrl(path: string | null | undefined) {
  if (!path) return null;
  return `${supabaseUrl}/storage/v1/object/public/${IMAGE_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

/** Storage path for a newly uploaded image: <subject>/<prefix>-<random>.<ext>. */
export function newImagePath(subjectId: string, prefix: string, file: File) {
  const ext = (file.name.split(".").pop() ?? "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
  return `${subjectId}/${prefix}-${crypto.randomUUID()}.${ext}`;
}
