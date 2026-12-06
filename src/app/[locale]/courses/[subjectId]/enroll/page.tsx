import { StorageImage } from "@/components/storage-image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { addLockedPreviews, getSubjectTree } from "@/lib/courses";
import { accessOf } from "@/lib/course-settings";
import { getMyCourseStatus, getPaymentSettings, getPricingOptions } from "@/lib/enrollment";
import { CheckoutForm } from "@/components/course/checkout-form";
import { courseImageUrl } from "@/lib/course-page";
import { getCertificateSettings } from "@/lib/certificates";
import { includedItems, offerCoupon } from "@/lib/offer";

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
  // Count the locked units too, like the course page's offer box.
  await addLockedPreviews(subject);
  const settings = await getPaymentSettings();
  const dict = getDictionary(locale);
  const t = dict.enroll;

  // A coupon code from the offer text becomes a one-tap button; the course page's
  // Enroll button sends it along (?coupon=) so it is already applied here.
  const [deal, certificate] = await Promise.all([offerCoupon(subjectId, option), getCertificateSettings(subjectId)]);
  const suggestedCoupon = deal?.code ?? null;
  const autoApply = deal && typeof sp.coupon === "string" && sp.coupon.toUpperCase() === deal.code ? deal : null;
  const included = includedItems(subject, option, Boolean(certificate?.enabled), t);
  const image = courseImageUrl(subject.card_image);

  const summary = (
    <>
      <div className="relative">
        {image ? (
          <StorageImage src={image} alt="" width={800} height={450} sizes="(min-width: 1024px) 420px, 100vw" priority className="aspect-[16/9] w-full object-cover" />
        ) : (
          <div className="flex aspect-[16/7] w-full items-end bg-[radial-gradient(circle_at_85%_15%,var(--color-crimson-600)_0,transparent_45%),radial-gradient(circle_at_20%_0%,var(--color-navy-700),var(--color-navy-950))] p-5">
            <p className="font-display text-3xl font-semibold text-white" dir="auto">
              {subject.title}
            </p>
          </div>
        )}
        <span className="absolute start-4 top-4 rounded-full bg-gold-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-navy-950">{t.yourOrder}</span>
      </div>
      <div className="p-5 pb-0">
        {image && (
          <p className="text-sm font-medium text-crimson-600" dir="auto">
            {subject.title}
          </p>
        )}
        <h2 className="mt-1 font-display text-2xl font-semibold text-navy-900" dir="auto">
          {option.title}
        </h2>
        {option.description && (
          <p className="offer-note mt-2 rounded-xl bg-gold-100 px-3 py-2 text-sm font-medium text-navy-900" dir="auto">
            {option.description}
          </p>
        )}
        <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-muted">{t.included}</p>
        <ul className="included mt-2 grid gap-1.5 text-sm text-ink">
          {included.map((x) => (
            <li key={x} className="flex items-center gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-50 text-[11px] font-bold text-navy-800" aria-hidden>
                ✓
              </span>
              {x}
            </li>
          ))}
        </ul>
      </div>
    </>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link href={back} className="text-sm text-muted hover:text-navy-800">
        <span aria-hidden className="inline-block rtl:rotate-180">
          ←
        </span>{" "}
        {t.back}
      </Link>
      <h1 className="mt-3 font-display text-3xl font-semibold text-navy-900 sm:text-4xl">{t.checkout}</h1>
      <div className="mt-6">
        <CheckoutForm
          locale={locale}
          userId={profile.id}
          subjectId={subjectId}
          option={{ id: option.id, price_cents: option.price_cents, compare_at_cents: option.compare_at_cents, currency: option.currency }}
          methods={settings.methods}
          details={settings.details}
          labels={t}
          summary={summary}
          suggestedCoupon={suggestedCoupon}
          initialCoupon={autoApply}
          codNote={settings.codNote}
          defaultName={profile.full_name}
        />
      </div>
    </div>
  );
}
