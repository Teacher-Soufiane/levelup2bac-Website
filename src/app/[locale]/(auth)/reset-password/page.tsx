import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { requireProfile } from "@/lib/auth";
import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { updatePassword } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/reset-password">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).auth.resetTitle } : {};
}

/** Reached from the password-reset email, which signs the user in first. */
export default async function ResetPasswordPage({ params }: PageProps<"/[locale]/reset-password">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  await requireProfile(locale, { skipDeviceCheck: true });
  const t = getDictionary(locale).auth;

  return (
    <AuthCard title={t.resetTitle}>
      <AuthForm
        action={updatePassword}
        locale={locale}
        submitLabel={t.submitReset}
        pendingLabel={t.pending}
        fields={[
          { name: "password", label: t.newPassword, type: "password", autoComplete: "new-password", hint: t.passwordHint },
        ]}
      />
    </AuthCard>
  );
}
