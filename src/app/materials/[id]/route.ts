import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Download a lesson material. Row level security decides whether the signed-in
 * user may see it; if so we redirect to a signed storage link valid for 60 seconds.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/materials/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: material } = await supabase
    .from("lesson_materials")
    .select("storage_path, file_name")
    .eq("id", id)
    .maybeSingle();
  if (!material) return new NextResponse("Not found", { status: 404 });

  const { data: signed } = await supabase.storage
    .from("materials")
    .createSignedUrl(material.storage_path, 60, { download: material.file_name });
  if (!signed?.signedUrl) return new NextResponse("Not found", { status: 404 });

  return NextResponse.redirect(signed.signedUrl, { headers: { "Cache-Control": "no-store" } });
}
