import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { getCurrentProfile } from "@/lib/auth";
import { AuthCard } from "@/components/auth-card";
import { AuthForm } from "@/components/auth-form";
import { GoogleButton } from "@/components/google-button";
import { isGoogleEnabled } from "@/lib/auth-providers";
import { resendConfirmation, signIn } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/login">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.login } : {};
}

export default async function LoginPage({ params, searchParams }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (await getCurrentProfile()) redirect(`/${locale}/dashboard`);
  const t = getDictionary(locale).auth;
  const { error } = await searchParams;

  return (
    <AuthCard title={t.loginTitle} lead={t.loginLead}>
      {(await isGoogleEnabled()) && <GoogleButton locale={locale} label={t.continueGoogle} or={t.or} />}
      <AuthForm
        action={signIn}
        locale={locale}
        submitLabel={t.submitLogin}
        pendingLabel={t.pending}
        initialError={error === "link" ? t.errors.generic : error === "google" ? t.googleError : error === "profile" ? t.errors.profile : error === "session" ? t.errors.session : error === "other-device" ? t.errors.otherDevice : undefined}
        resend={{ action: resendConfirmation, label: t.resend }}
        fields={[
          { name: "email", label: t.email, type: "email", autoComplete: "email" },
          { name: "password", label: t.password, type: "password", autoComplete: "current-password" },
        ]}
      />
      <div className="mt-6 flex flex-wrap justify-between gap-2 text-sm">
        <Link href={`/${locale}/forgot-password`} className="text-muted underline-offset-4 hover:text-navy-800 hover:underline">
          {t.forgot}
        </Link>
        <p className="text-muted">
          {t.noAccount}{" "}
          <Link href={`/${locale}/signup`} className="font-semibold text-crimson-600 underline-offset-4 hover:underline">
            {getDictionary(locale).nav.signup}
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
