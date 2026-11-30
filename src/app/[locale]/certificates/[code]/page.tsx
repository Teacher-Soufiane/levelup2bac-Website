import Image from "next/image";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { verifyCertificate } from "@/lib/certificates";
import { PrintButton } from "@/components/course/print-button";

export async function generateMetadata({ params }: PageProps<"/[locale]/certificates/[code]">): Promise<Metadata> {
  const { locale, code } = await params;
  if (!isLocale(locale)) return {};
  const cert = await verifyCertificate(code);
  const t = getDictionary(locale).certificates;
  return { title: cert ? `${cert.certificate_title || t.defaultTitle} · ${cert.full_name}` : t.notFound, robots: { index: false } };
}

async function origin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

/** A certificate of completion. Public: the link itself is the proof that it is genuine. */
export default async function CertificatePage({ params }: PageProps<"/[locale]/certificates/[code]">) {
  const { locale, code } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale).certificates;
  const cert = await verifyCertificate(code);
  if (!cert) {
    return (
      <main className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-navy-900">{t.notFound}</h1>
        <p className="mt-2 text-muted">{t.notFoundLead}</p>
      </main>
    );
  }
  const date = new Intl.DateTimeFormat(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-MA" : "en-GB", { dateStyle: "long" }).format(new Date(cert.issued_at));
  const link = `${await origin()}/${locale}/certificates/${cert.code}`;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 print:max-w-none print:p-0">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <p className="certificate-genuine flex items-center gap-2 rounded-full bg-teal-50 px-4 py-1.5 text-sm font-semibold text-teal-800">
          <span aria-hidden>✓</span> {t.genuine}
        </p>
        <PrintButton label={t.print} />
      </div>

      <article className="certificate relative mx-auto aspect-[1.414] w-full overflow-hidden bg-white text-center shadow-card ring-1 ring-line print:h-screen print:w-screen print:shadow-none print:ring-0 [container-type:inline-size]">
        <div aria-hidden className="absolute -end-[8cqw] -top-[8cqw] h-[26cqw] w-[26cqw] rounded-full bg-gold-100" />
        <div aria-hidden className="absolute -bottom-[10cqw] -start-[6cqw] h-[24cqw] w-[24cqw] rounded-full bg-crimson-50" />
        <div aria-hidden className="absolute inset-[2.2cqw] rounded-[0.6cqw] border-[0.35cqw] border-navy-800" />
        <div aria-hidden className="absolute inset-[3.2cqw] rounded-[0.4cqw] border-[0.12cqw] border-gold-400" />

        <div className="relative flex h-full flex-col items-center justify-center px-[9cqw]">
          <Image src="/brand/logo.png" alt="Level UP 2BAC" width={160} height={160} className="h-auto w-[9cqw]" priority />
          <p className="mt-[1.5cqw] text-[1.3cqw] font-semibold uppercase tracking-[0.35em] text-crimson-600">Level UP 2BAC</p>
          <h1 className="certificate-title mt-[1.2cqw] font-display text-[4.4cqw] font-semibold leading-tight text-navy-900" dir="auto">
            {cert.certificate_title || t.defaultTitle}
          </h1>
          <p className="mt-[2.4cqw] text-[1.7cqw] text-muted">{t.presented}</p>
          <p className="certificate-name mt-[0.8cqw] border-b-[0.15cqw] border-gold-400 px-[3cqw] pb-[0.6cqw] font-display text-[5cqw] font-semibold leading-tight text-navy-900" dir="auto">
            {cert.full_name}
          </p>
          <p className="mt-[2cqw] text-[1.7cqw] text-muted">{t.completed}</p>
          <p className="certificate-course mt-[0.6cqw] text-[2.6cqw] font-semibold text-navy-900" dir="auto">
            {cert.course_title}
          </p>

          <div className="mt-[4cqw] grid w-full grid-cols-3 items-end gap-[3cqw] text-[1.35cqw]">
            <div>
              <p className="font-semibold text-navy-900">{date}</p>
              <p className="mt-[0.4cqw] border-t-[0.1cqw] border-line pt-[0.4cqw] text-muted">{t.date}</p>
            </div>
            <div className="flex justify-center">
              <span aria-hidden className="flex h-[8cqw] w-[8cqw] items-center justify-center rounded-full bg-crimson-600 text-[1.1cqw] font-bold uppercase leading-tight tracking-wider text-white shadow-[0_0_0_0.5cqw_rgba(200,16,46,0.15)]">
                {t.seal}
              </span>
            </div>
            <div>
              <p className="font-display text-[2cqw] italic text-navy-900" dir="auto">
                {cert.certificate_signer || "Level UP 2BAC"}
              </p>
              <p className="mt-[0.4cqw] border-t-[0.1cqw] border-line pt-[0.4cqw] text-muted">{t.signature}</p>
            </div>
          </div>

          <p className="certificate-code mt-[3cqw] text-[1.1cqw] text-muted">
            {t.code} <bdi className="font-mono font-semibold text-navy-900">{cert.code}</bdi> · {t.check} <bdi dir="ltr">{link}</bdi>
          </p>
        </div>
      </article>
    </main>
  );
}
