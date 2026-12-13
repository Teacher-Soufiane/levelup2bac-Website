import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { ImportExport } from "@/components/game-zone-admin/import-export";
import { PageHead } from "@/components/game-zone-admin/ui";

export default async function ImportPage({ params }: PageProps<"/[locale]/admin/game-zone/import">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const supabase = await createClient();
  const { data: units } = await supabase.from("gz_units").select("unit, title").order("unit");
  return (
    <>
      <PageHead
        title="Import / Export"
        lead="Add or update many questions at once with a spreadsheet (CSV). Nothing is saved until you confirm, and every row that is not imported is listed with the reason."
      />
      <ImportExport base={`/${locale}/admin/game-zone`} units={units ?? []} />
    </>
  );
}
