import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getEmailAdmin } from "@/lib/emails/data";
import { emailStrings } from "@/lib/emails/strings";
import { EmailsAdmin } from "@/components/admin/emails-admin";

export async function generateMetadata({ params }: PageProps<"/[locale]/admin/emails">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: emailStrings(locale).title } : {};
}

export default async function EmailsPage({ params }: PageProps<"/[locale]/admin/emails">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <EmailsAdmin locale={locale} data={await getEmailAdmin()} />;
}
