import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { requireAdmin } from "@/lib/auth";
import { GzTabs } from "@/components/game-zone-admin/tabs";
import { ConfirmProvider, ToastProvider } from "@/components/game-zone-admin/ui";

export const metadata: Metadata = { title: "Game Admin" };

/**
 * LEVEL-UP GAME ADMIN. The admin layout above already sends non-admins away;
 * this checks again so the section is protected even if it is moved. Every
 * action and database function checks the admin role a third time.
 */
export default async function GameAdminLayout({ children, params }: LayoutProps<"/[locale]/admin/game-zone">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdmin(locale);
  const base = `/${locale}/admin/game-zone`;
  const tabs = [
    { href: base, label: "Overview", icon: "◧" },
    { href: `${base}/questions`, label: "Question Bank", icon: "❓" },
    { href: `${base}/games`, label: "Games", icon: "🎮" },
    { href: `${base}/stages`, label: "Stages", icon: "🗺️" },
    { href: `${base}/dialogues`, label: "Dialogues", icon: "💬" },
    { href: `${base}/curriculum`, label: "Curriculum", icon: "📚" },
    { href: `${base}/import`, label: "Import / Export", icon: "⇅" },
    { href: `${base}/rewards`, label: "Rewards", icon: "🏆" },
    { href: `${base}/progress`, label: "Student Progress", icon: "👩‍🎓" },
    { href: `${base}/analytics`, label: "Analytics", icon: "📈" },
    { href: `${base}/activity`, label: "Activity Log", icon: "🧾" },
  ];
  return (
    <ToastProvider>
      <ConfirmProvider>
        <div dir="ltr" lang="en" className="gz-admin">
          <header className="mb-6 overflow-hidden rounded-2xl bg-navy-900 text-white shadow-[0_10px_30px_-12px_rgba(14,35,96,0.6)]">
            <div className="relative px-5 pt-5 pb-3 sm:px-6">
              <div aria-hidden className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-[#2f5bea]/40 blur-3xl" />
              <p className="relative text-[11px] font-black tracking-[0.3em] text-gold-400">LEVEL-UP</p>
              <h1 className="relative font-display text-2xl font-semibold sm:text-3xl">Game Admin</h1>
              <p className="relative mt-0.5 text-sm text-white/70">Manage the Game Zone: questions, games, stages and rewards.</p>
            </div>
            <div className="border-t border-white/10 bg-navy-950/40 px-3 py-2 sm:px-4">
              <GzTabs tabs={tabs} base={base} />
            </div>
          </header>
          {children}
        </div>
      </ConfirmProvider>
    </ToastProvider>
  );
}
