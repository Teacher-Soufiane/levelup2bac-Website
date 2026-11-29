import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile, type Profile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setAccountActive } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/students">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).admin.nav.students } : {};
}

export default async function StudentsPage({ params }: PageProps<"/[locale]/admin/students">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.admin;
  const me = await getCurrentProfile();

  // RLS lets admins read every profile; students would only get their own row.
  const supabase = await createClient();
  const { data, count } = await supabase
    .from("profiles")
    .select("id, email, full_name, role, locale, is_active, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(500);
  const accounts = (data ?? []) as Profile[];
  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", {
    dateStyle: "medium",
  });

  return (
    <>
      <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.nav.students}</h1>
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
            <table className="w-full text-sm">
              <thead className="bg-paper text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3 text-start font-semibold">{t.name}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.email}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.role}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.joined}</th>
                  <th className="px-5 py-3 text-start font-semibold">{t.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {accounts.map((a) => (
                  <tr key={a.id} data-email={a.email} className={a.is_active ? "" : "bg-paper/60"}>
                    <td className="px-5 py-3 font-medium text-navy-900">
                      <Link href={`/${locale}/admin/students/${a.id}`} className="report-link hover:underline" title={dict.report.view}>
                        {a.full_name || t.noName}
                      </Link>
                      {a.id === me?.id && <span className="ms-1 text-xs font-normal text-muted">({t.you})</span>}
                    </td>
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
                    <td className="px-5 py-3">
                      {a.id === me?.id ? (
                        <span className="text-xs font-medium text-teal-700">{t.active}</span>
                      ) : (
                        <form action={setAccountActive} className="flex items-center gap-2">
                          <input type="hidden" name="locale" value={locale} />
                          <input type="hidden" name="id" value={a.id} />
                          <input type="hidden" name="value" value={String(!a.is_active)} />
                          <span className={`text-xs font-medium ${a.is_active ? "text-teal-700" : "text-crimson-700"}`}>
                            {a.is_active ? t.active : t.inactive}
                          </span>
                          <button className="rounded-full border border-line px-2.5 py-1 text-xs text-muted transition hover:border-navy-700 hover:text-navy-800">
                            {a.is_active ? t.deactivate : t.activate}
                          </button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
