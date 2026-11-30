import Link from "next/link";
import type { CourseAccess } from "@/lib/course-settings";

const STYLE: Record<CourseAccess, string> = {
  draft: "bg-paper-deep text-muted ring-1 ring-line",
  public: "bg-teal-50 text-teal-800 ring-1 ring-teal-700/20",
  private: "bg-navy-50 text-navy-900 ring-1 ring-navy-700/20",
  coming_soon: "bg-gold-100 text-navy-900 ring-1 ring-gold-400/60",
  closed: "bg-crimson-50 text-crimson-700 ring-1 ring-crimson-600/20",
};

/** The course's access state; opens the Access settings. */
export function AccessBadge({ href, access, label }: { href: string; access: CourseAccess; label: string }) {
  return (
    <Link href={href} data-access={access} className={`access-badge inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${STYLE[access]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden />
      {label}
    </Link>
  );
}
