import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { DEVICE_COOKIE } from "@/lib/device-cookie";
import { RemoveDeviceButton } from "./remove-device";

export async function generateMetadata({ params }: PageProps<"/[locale]/devices">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).devices.title } : {};
}

type Device = { id: string; device_id: string; label: string; created_at: string; last_seen_at: string };

export default async function DevicesPage({ params, searchParams }: PageProps<"/[locale]/devices">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // This page is where a blocked 3rd device lands, so it doesn't run the device check itself.
  const profile = await requireProfile(locale, { skipDeviceCheck: true });
  const dict = getDictionary(locale);
  const t = dict.devices;
  const { blocked } = await searchParams;

  const [supabase, store] = await Promise.all([createClient(), cookies()]);
  const { data } = await supabase
    .from("student_devices")
    .select("id, device_id, label, created_at, last_seen_at")
    .eq("user_id", profile.id)
    .order("created_at");
  const devices = (data ?? []) as Device[];
  const current = store.get(DEVICE_COOKIE)?.value;
  const isBlocked = blocked === "1" && !devices.some((d) => d.device_id === current);
  const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "medium" });

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold text-navy-900">{t.title}</h1>
      <p className="mt-2 text-muted">{t.lead}</p>

      {isBlocked && (
        <p role="alert" className="device-blocked mt-6 rounded-xl border border-crimson-600/25 bg-crimson-50 px-4 py-3 font-medium text-crimson-700">
          {t.blocked}
        </p>
      )}

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-[var(--radius-card)] border border-line bg-white shadow-card">
        {devices.length === 0 && <li className="px-5 py-6 text-center text-muted">{t.none}</li>}
        {devices.map((d) => (
          <li key={d.id} className="device-row flex flex-wrap items-center justify-between gap-3 px-5 py-4">
            <div className="flex items-center gap-3">
              <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  {/phone|iPhone/i.test(d.label) ? (
                    <path d="M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2" />
                  ) : (
                    <path d="M3 5h18v11H3zM8 20h8M12 16v4" />
                  )}
                </svg>
              </span>
              <div>
                <p className="font-semibold text-navy-900" dir="ltr">
                  {d.label || "—"}
                  {d.device_id === current && (
                    <span className="ms-2 rounded-full bg-teal-50 px-2 py-0.5 align-middle text-xs font-semibold text-teal-800" dir="auto">
                      {t.thisDevice}
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted">
                  {t.added} {fmt.format(new Date(d.created_at))} · {t.lastSeen} {fmt.format(new Date(d.last_seen_at))}
                </p>
              </div>
            </div>
            {d.device_id !== current && <RemoveDeviceButton id={d.id} locale={locale} labels={t} errorLabel={dict.auth.errors.generic} />}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-muted">{t.rule}</p>

      <Link href={`/${locale}/dashboard`} className="mt-8 inline-block rounded-full bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-900">
        {t.goCourses}
      </Link>
    </div>
  );
}
