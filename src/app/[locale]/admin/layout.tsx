import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { missingSetupFiles } from "@/lib/courses";

export default async function AdminLayout({ children, params }: LayoutProps<"/[locale]/admin">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdmin(locale);
  const t = getDictionary(locale).admin;
  const missing = await missingSetupFiles();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-widest text-crimson-600">{t.title}</p>
        <AdminNav
          locale={locale}
          items={[
            { href: `/${locale}/admin`, label: t.nav.dashboard },
            { href: `/${locale}/admin/courses`, label: t.nav.courses },
            { href: `/${locale}/admin/videos`, label: t.nav.videos },
            { href: `/${locale}/admin/payments`, label: t.nav.payments },
            { href: `/${locale}/admin/students`, label: t.nav.students },
          ]}
        />
      </div>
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
  );
}
