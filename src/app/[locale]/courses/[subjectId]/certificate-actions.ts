"use server";

import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";

/** Gives the signed-in student their certificate (the database checks they finished) and opens it. */
export async function claimCertificate(formData: FormData) {
  const locale = String(formData.get("locale") ?? "");
  const subjectId = String(formData.get("subject_id") ?? "");
  const safeLocale = isLocale(locale) ? locale : "fr";
  const supabase = await createClient();
  const { data } = await supabase.rpc("claim_certificate", { target_subject: subjectId });
  if (typeof data === "string" && data) redirect(`/${safeLocale}/certificates/${data}`);
  redirect(`/${safeLocale}/courses/${subjectId}?certificate=not-yet`);
}
