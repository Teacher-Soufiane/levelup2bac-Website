import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { requestPasswordReset } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/forgot-password">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).auth.forgotTitle } : {};
}

export default async function ForgotPasswordPage({ params }: PageProps<"/[locale]/forgot-password">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale).auth;

  return (
    <AuthCard title={t.forgotTitle} lead={t.forgotLead}>
      <AuthForm
        action={requestPasswordReset}
        locale={locale}
        submitLabel={t.submitForgot}
        pendingLabel={t.pending}
        hideOnMessage
        fields={[{ name: "email", label: t.email, type: "email", autoComplete: "email" }]}
      />
      <Link href={`/${locale}/login`} className="mt-6 inline-block text-sm text-muted underline-offset-4 hover:text-navy-800 hover:underline">
        {t.backToLogin}
      </Link>
    </AuthCard>
  );
}
