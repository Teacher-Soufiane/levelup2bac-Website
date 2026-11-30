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
import { signUp } from "../actions";

export async function generateMetadata({ params }: PageProps<"/[locale]/signup">): Promise<Metadata> {
  const { locale } = await params;
  return isLocale(locale) ? { title: getDictionary(locale).nav.signup } : {};
}

export default async function SignupPage({ params }: PageProps<"/[locale]/signup">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  if (await getCurrentProfile()) redirect(`/${locale}/dashboard`);
  const dict = getDictionary(locale);
  const t = dict.auth;

  return (
    <AuthCard title={t.signupTitle} lead={t.signupLead}>
      {(await isGoogleEnabled()) && <GoogleButton locale={locale} label={t.continueGoogle} or={t.or} />}
      <AuthForm
        action={signUp}
        locale={locale}
        submitLabel={t.submitSignup}
        pendingLabel={t.pending}
        hideOnMessage
        fields={[
          { name: "fullName", label: t.fullName, type: "text", autoComplete: "name" },
          { name: "email", label: t.email, type: "email", autoComplete: "email" },
          { name: "password", label: t.password, type: "password", autoComplete: "new-password", hint: t.passwordHint },
        ]}
      />
      <p className="mt-6 text-sm text-muted">
        {t.haveAccount}{" "}
        <Link href={`/${locale}/login`} className="font-semibold text-crimson-600 underline-offset-4 hover:underline">
          {dict.nav.login}
        </Link>
      </p>
    </AuthCard>
  );
}
