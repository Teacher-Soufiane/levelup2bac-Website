import { StorageImage } from "@/components/storage-image";
import type { SubjectColor } from "@/lib/courses";

const BODY: Record<SubjectColor, string> = {
  navy: "bg-navy-800 text-white",
  crimson: "bg-crimson-600 text-white",
  gold: "bg-gold-400 text-navy-950",
  teal: "bg-teal-700 text-white",
  violet: "bg-violet-700 text-white",
};

/**
 * A course in the students' course list: the teacher's card image on top (when
 * there is one), then the title and description on the course colour.
 */
export function CourseCard({
  title,
  description,
  color,
  imageUrl,
  badge,
  children,
}: {
  title: string;
  description: string;
  color: SubjectColor;
  imageUrl: string | null;
  badge?: string | null;
  children?: React.ReactNode;
}) {
  return (
    <span className={`course-card relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] shadow-card ${BODY[color]}`}>
      {imageUrl && (
        <StorageImage
          src={imageUrl}
          alt=""
          width={640}
          height={360}
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="course-card-image block aspect-video w-full bg-paper-deep object-cover"
        />
      )}
      {badge && (
        <span className="course-badge absolute end-3 top-3 rounded-full bg-gold-400 px-3 py-1 text-xs font-bold text-navy-950 shadow-sm ring-1 ring-navy-950/10">{badge}</span>
      )}
      <span className={`flex flex-1 flex-col justify-between p-5 ${imageUrl ? "" : "min-h-40"}`}>
        <span className="block">
          <span className="block font-display text-2xl font-semibold" dir="auto">
            {title}
          </span>
          {description && (
            <span className="mt-1 line-clamp-2 block text-sm opacity-85" dir="auto">
              {description}
            </span>
          )}
        </span>
        {children}
      </span>
    </span>
  );
}
