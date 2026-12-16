import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireAdmin } from "@/lib/auth";
import { AdminSidebar, type SidebarGroup } from "@/components/admin/admin-sidebar";
import { missingSetupFiles } from "@/lib/courses";
import { emailStrings } from "@/lib/emails/strings";
import { commentStrings } from "@/lib/comments/strings";
import { getUnansweredCount } from "@/lib/comments/data";
import { liveStrings } from "@/lib/live/strings";
import { popupStrings } from "@/lib/popups/strings";
import { tourStrings } from "@/lib/tour/strings";

const ICONS = {
  home: "M3 11 12 4l9 7M5 10v10h5v-6h4v6h5V10",
  courses: "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Zm0 14a2 2 0 0 1 2-2h11",
  users: "M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm10 8v-1.5a3.5 3.5 0 0 0-2.5-3.35M15 4.15a3.5 3.5 0 0 1 0 6.7",
  commerce: "M3 5h2l2.4 10.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2M9 20.5h.01M17 20.5h.01",
  website: "M3 5h18v14H3zM3 9h18M7 7h.01M10 7h.01",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  games:
    "M6 12h4M8 10v4M15 11h.01M18 13h.01M17.3 5H6.7a4 4 0 0 0-3.95 3.37l-.95 6.1A3 3 0 0 0 4.76 18c.8 0 1.56-.32 2.12-.88L8.5 15.5h7l1.62 1.62c.56.56 1.32.88 2.12.88a3 3 0 0 0 2.96-3.53l-.95-6.1A4 4 0 0 0 17.3 5Z",
  live: "M3 7h13v10H3zM16 10.5l5-3v9l-5-3",
  popups: "M4 5h16v12H4zM8 21h8M12 17v4M9 9h6M9 12h4",
  tour: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21ZM12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  comments: "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12ZM8.5 10.5h7M8.5 13.5h4",
};

export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdmin(locale);
  const dict = getDictionary(locale);
  const t = dict.admin;
  const n = dict.adminNav;
  const [missing, unanswered] = await Promise.all([missingSetupFiles(), getUnansweredCount()]);
  const commentsLabel = commentStrings(locale).navComments + (unanswered > 0 ? ` (${unanswered})` : "");
  const a = `/${locale}/admin`;

  // Only features that exist on the site; pricing and certificates live in each course's settings.
  const groups: SidebarGroup[] = [
    { key: "home", label: t.nav.dashboard, icon: ICONS.home, items: [{ href: a, label: t.nav.dashboard }] },
    {
      key: "courses",
      label: n.courses,
      icon: ICONS.courses,
      items: [
        { href: `${a}/courses`, label: n.allCourses },
        { href: `${a}/courses#new-course`, label: n.newCourse },
        { href: `${a}/videos`, label: n.videos },
      ],
    },
    {
      // The Game Admin is in English, like the Game Zone itself.
      key: "games",
      label: "Game Zone",
      icon: ICONS.games,
      items: [
        { href: `${a}/game-zone`, label: "Overview" },
        { href: `${a}/game-zone/questions`, label: "Question Bank" },
        { href: `${a}/game-zone/games`, label: "Games" },
        { href: `${a}/game-zone/import`, label: "Import / Export" },
      ],
    },
    {
      key: "users",
      label: n.users,
      icon: ICONS.users,
      items: [
        { href: `${a}/students`, label: n.students },
        { href: `${a}/students?add=1`, label: n.addUser },
      ],
    },
    {
      key: "commerce",
      label: n.commerce,
      icon: ICONS.commerce,
      items: [
        { href: `${a}/payments#pending`, label: n.pending },
        { href: `${a}/payments#history`, label: n.history },
        { href: `${a}/payments#coupons`, label: n.coupons },
        { href: `${a}/payments#settings`, label: n.paymentSettings },
      ],
    },
    { key: "live", label: liveStrings(locale).navAdmin, icon: ICONS.live, items: [{ href: `${a}/live`, label: liveStrings(locale).navAdmin }] },
    { key: "popups", label: popupStrings(locale).nav, icon: ICONS.popups, items: [{ href: `${a}/popups`, label: popupStrings(locale).nav }] },
    { key: "tour", label: tourStrings(locale).nav, icon: ICONS.tour, items: [{ href: `${a}/tour`, label: tourStrings(locale).nav }] },
    { key: "comments", label: commentsLabel, icon: ICONS.comments, items: [{ href: `${a}/comments`, label: commentsLabel }] },
    { key: "emails", label: emailStrings(locale).navEmails, icon: ICONS.mail, items: [{ href: `${a}/emails`, label: emailStrings(locale).navEmails }] },
    {
      key: "website",
      label: n.website,
      icon: ICONS.website,
      items: [
        { href: `/${locale}`, label: n.viewSite },
        { href: `/${locale}/dashboard`, label: n.studentView },
      ],
    },
  ];

  return (
    <div className="mx-auto grid max-w-[88rem] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8 lg:py-8">
      <div className="lg:row-span-2">
        <Suspense>
          <AdminSidebar groups={groups} title={t.title} menuLabel={n.menu} closeLabel={dict.activities.close} />
        </Suspense>
      </div>
      <div className="min-w-0">
        {missing.length > 0 && (
          <div role="alert" className="setup-needed mb-8 rounded-[var(--radius-card)] border border-gold-400 bg-gold-100 px-5 py-4 text-navy-900">
            <p className="font-semibold">⚠ {t.setupNeeded}</p>
            <p className="mt-1 text-sm">{t.setupNeededLead}</p>
            <ol className="mt-2 list-inside list-decimal font-mono text-sm" dir="ltr">
              {missing.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ol>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
