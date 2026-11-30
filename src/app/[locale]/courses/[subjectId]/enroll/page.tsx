import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { getSubjectTree } from "@/lib/courses";
import { accessOf } from "@/lib/course-settings";
import { getMyCourseStatus, getPaymentSettings, getPricingOptions } from "@/lib/enrollment";
import { formatMoney } from "@/lib/pricing";
import { CheckoutForm } from "@/components/course/checkout-form";

export async function generateMetadata({ params }: PageProps<"/[locale]/courses/[subjectId]/enroll">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).enroll.checkout } : {};
}

export default async function EnrollPage({ params, searchParams }: PageProps<"/[locale]/courses/[subjectId]/enroll">) {
  const { locale, subjectId } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await requireProfile(locale);
  const subject = await getSubjectTree(subjectId);
  if (!subject) notFound();
  const sp = await searchParams;
  const options = await getPricingOptions(subjectId);
  const option = options.find((o) => o.id === sp.option) ?? options[0];
  const back = `/${locale}/courses/${subjectId}`;
  const access = accessOf(subject);
  if (!option || (access !== "public" && access !== "private")) redirect(back);
  const status = await getMyCourseStatus(subjectId, profile.id);
  if (status.enrolled || status.lastPayment?.status === "pending") redirect(back);
  const settings = await getPaymentSettings();
  const dict = getDictionary(locale);
  const t = dict.enroll;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Link href={back} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">
          ←
        </span>{" "}
        {t.back}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.checkout}</h1>
      <div className="mt-4 rounded-2xl bg-navy-800 p-5 text-white">
        <p className="text-sm opacity-80" dir="auto">
          {subject.title}
        </p>
        <p className="mt-1 text-xl font-semibold" dir="auto">
          {option.title}
        </p>
        {option.description && (
          <p className="mt-1 text-sm opacity-85" dir="auto">
            {option.description}
          </p>
        )}
        <p className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-2xl font-semibold" dir="ltr">
            {formatMoney(option.price_cents, option.currency, locale)}
          </span>
          {option.compare_at_cents && (
            <s className="text-sm opacity-70" dir="ltr">
              {formatMoney(option.compare_at_cents, option.currency, locale)}
            </s>
          )}
          {option.access_days && (
            <span className="ms-auto text-xs opacity-80">
              <bdi>{option.access_days}</bdi> {dict.pricing.days}
            </span>
          )}
        </p>
      </div>
      <div className="mt-6">
        <CheckoutForm
          locale={locale}
          userId={profile.id}
          subjectId={subjectId}
          option={{ id: option.id, price_cents: option.price_cents, compare_at_cents: option.compare_at_cents, currency: option.currency }}
          methods={settings.methods}
          details={{ bank: settings.bank, cashplus: settings.cashplus, cod: settings.cod }}
          labels={t}
        />
      </div>
    </div>
  );
}
