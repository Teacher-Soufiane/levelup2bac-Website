import { createClient } from "@/lib/supabase/server";

export type CertificateSettings = { enabled: boolean; title: string; signer: string };
export type IssuedCertificate = { code: string; user_id: string; full_name: string; issued_at: string };
export type VerifiedCertificate = { code: string; full_name: string; course_title: string; issued_at: string; certificate_title: string; certificate_signer: string };

/** A course's certificate options. Null when setup file 12 hasn't been run yet. */
export async function getCertificateSettings(subjectId: string): Promise<CertificateSettings | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("subjects").select("certificate_enabled, certificate_title, certificate_signer").eq("id", subjectId).maybeSingle();
  if (error || !data) return null;
  return { enabled: Boolean(data.certificate_enabled), title: data.certificate_title ?? "", signer: data.certificate_signer ?? "" };
}

/** How many published activities the signed-in student completed in this course. */
export async function getCourseCompletion(subjectId: string) {
  const supabase = await createClient();
  const { data } = await supabase.rpc("course_completion", { target_subject: subjectId });
  const row = (Array.isArray(data) ? data[0] : data) as { total?: number; done?: number } | null;
  return { total: row?.total ?? 0, done: row?.done ?? 0 };
}

export async function getMyCertificateCode(subjectId: string, userId: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("certificates").select("code").eq("subject_id", subjectId).eq("user_id", userId).maybeSingle();
  return (data?.code as string | undefined) ?? null;
}

export async function listCertificates(subjectId: string): Promise<IssuedCertificate[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("certificates").select("code, user_id, full_name, issued_at").eq("subject_id", subjectId).order("issued_at", { ascending: false });
  return (data ?? []) as IssuedCertificate[];
}

/** Public check of a certificate code. */
export async function verifyCertificate(code: string): Promise<VerifiedCertificate | null> {
  if (!/^[A-Z0-9-]{4,20}$/i.test(code)) return null;
  const supabase = await createClient();
  const { data } = await supabase.rpc("verify_certificate", { cert_code: code });
  const row = Array.isArray(data) ? data[0] : data;
  return (row as VerifiedCertificate | undefined) ?? null;
}
