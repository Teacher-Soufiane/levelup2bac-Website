import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireAdmin, type Profile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.admin } : {};
}

export default async function AdminPage({ params }: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireAdmin(locale);
  const dict = getDictionary(locale);
  const t = dict.admin;

  // RLS lets admins read every profile; students would only get their own row.
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, locale, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(200);
  const accounts = (data ?? []) as Profile[];
  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", {
    dateStyle: "medium",
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.title}</h1>
      <p className="mt-1 text-muted">{t.lead}</p>

      <section className="mt-8 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold text-navy-900">{t.studentsTitle}</h2>
          <span className="text-sm text-muted">
            {count ?? accounts.length} {t.total}
          </span>
        </div>
        {accounts.length === 0 ? (
          <p className="px-5 py-10 text-center text-muted">{t.empty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-sm">
              <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-start font-semibold">{t.name}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.email}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.role}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.joined}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {accounts.map((a) => (
                  <tr key={a.id}>
                    <td className="px-5 py-3 font-medium text-navy-900">{a.full_name || t.noName}</td>
                    <td className="px-5 py-3 text-muted" dir="ltr">
                      {a.email}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          a.role === "admin" ? "bg-crimson-50 text-crimson-700" : "bg-navy-50 text-navy-800"
                        }`}
                      >
                        {dict.dashboard.role[a.role]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-muted">{dateFmt.format(new Date(a.created_at))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
