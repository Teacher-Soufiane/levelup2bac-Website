import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { getSubjectTree } from "@/lib/courses";
import { accessOf } from "@/lib/course-settings";
import { getMyCourseStatus, getPaymentSettings, getPricingOptions } from "@/lib/enrollment";
import { CheckoutForm } from "@/components/course/checkout-form";
import { courseImageUrl } from "@/lib/course-page";
import { getCertificateSettings } from "@/lib/certificates";
import { checkCoupon } from "./actions";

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

  // A coupon code the teacher wrote in the offer text ("use coupon BAC2027")
  // becomes a one-tap button, but only if it really works for this course.
  const candidates = [...new Set(`${option.title} ${option.description ?? ""}`.match(/\b[A-Z][A-Z0-9]{3,19}\b/g) ?? [])].slice(0, 3);
  let suggestedCoupon: string | null = null;
  for (const c of candidates) {
    if ((await checkCoupon({ subjectId, code: c })) !== null) {
      suggestedCoupon = c;
      break;
    }
  }

  const certificate = await getCertificateSettings(subjectId);
  const units = subject.units.filter((u) => u.is_published);
  const lessons = units.flatMap((u) => u.lessons.filter((l) => l.is_published));
  const count = (n: number, one: string, many: string) => (n > 0 ? (n === 1 ? one : many).replace("{n}", String(n)) : null);
  const included = [
    count(units.length, t.incUnit, t.incUnits),
    count(lessons.length, t.incLesson, t.incLessons),
    count(lessons.filter((l) => l.video_id).length, t.incVideo, t.incVideos),
    count(lessons.filter((l) => l.quizCount > 0).length, t.incQuiz, t.incQuizzes),
    certificate?.enabled ? t.incCertificate : null,
    option.access_days ? t.incDays.replace("{n}", String(option.access_days)) : t.incForever,
  ].filter((x): x is string => Boolean(x));
  const image = courseImageUrl(subject.card_image);

  const summary = (
    <>
      <div className="relative">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" className="aspect-[16/9] w-full object-cover" />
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
          details={{ bank: settings.bank, cashplus: settings.cashplus, cod: settings.cod }}
          labels={t}
          summary={summary}
          suggestedCoupon={suggestedCoupon}
          codNote={settings.codNote}
          defaultName={profile.full_name}
        />
      </div>
    </div>
  );
}
