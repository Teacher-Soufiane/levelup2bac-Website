import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile, type Profile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setAccountActive } from "../actions";
import { AddUserPanel } from "@/components/admin/add-user-panel";
import { getPaymentSettings } from "@/lib/enrollment";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/students">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).admin.nav.students } : {};
}

const PAGE_SIZE = 50;

export default async function StudentsPage({ params, searchParams }: PageProps<"/[locale]/admin/students">) {
  const { locale } = await params;
  const sp = await searchParams;
  const rawQ = typeof sp.q === "string" ? sp.q : "";
  // Strip characters that have meaning in PostgREST filter syntax.
  const q = rawQ.replace(/[,()%*\\]/g, " ").trim().slice(0, 80);
  const page = Math.max(1, Math.min(10000, Number.parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1));
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const t = dict.admin;
  const me = await getCurrentProfile();

  // RLS lets admins read every profile; students would only get their own row.
  const supabase = await createClient();
  let query = supabase
    .from("profiles")
    .select("id, email, full_name, role, locale, is_active, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (q) query = query.or(`email.ilike.%${q}%,full_name.ilike.%${q}%`);
  const [{ data, count }, { data: subjectRows }, paySettings] = await Promise.all([query, supabase.from("subjects").select("id, title").order("position"), getPaymentSettings()]);
  const accounts = (data ?? []) as Profile[];
  const total = count ?? accounts.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageHref = (n: number) => {
    const u = new URLSearchParams();
    if (q) u.set("q", q);
    if (n > 1) u.set("page", String(n));
    const s = u.toString();
    return `/${locale}/admin/students${s ? `?${s}` : ""}`;
  };
  const dateFmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", {
    dateStyle: "medium",
  });

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.nav.students}</h1>
        <AddUserPanel
          locale={locale}
          t={dict.addUser}
          methods={dict.studentProfile.methods}
          methodChoices={paySettings.choices}
          closeLabel={dict.activities.close}
          courses={(subjectRows ?? []) as { id: string; title: string }[]}
          openOnLoad={sp.add === "1"}
        />
      </div>
      <p className="mt-1 text-muted">{t.lead}</p>

      <section className="mt-8 overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-lg font-semibold text-navy-900">{t.studentsTitle}</h2>
          <span className="text-sm text-muted">
            {total} {t.total}
          </span>
        </div>
        <form method="get" action={`/${locale}/admin/students`} className="students-search flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            maxLength={80}
            className="min-w-0 flex-1 rounded-full border border-line px-4 py-2 text-sm focus:border-navy-700 focus:outline-none"
          />
          <button className="rounded-full bg-navy-800 px-4 py-2 text-sm font-medium text-white hover:bg-navy-900">{t.search}</button>
          {q && (
            <Link href={`/${locale}/admin/students`} className="text-sm text-muted hover:underline">
              {t.clearSearch}
            </Link>
          )}
        </form>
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
        {pages > 1 && (
          <nav className="students-pager flex items-center justify-between border-t border-line px-5 py-3 text-sm">
            {page > 1 ? (
              <Link href={pageHref(page - 1)} className="rounded-full border border-line px-3 py-1 hover:border-navy-700">
                {t.prevPage}
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted">
              {t.pageLabel} {page} / {pages}
            </span>
            {page < pages ? (
              <Link href={pageHref(page + 1)} className="rounded-full border border-line px-3 py-1 hover:border-navy-700">
                {t.nextPage}
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </section>
    </>
  );
}
