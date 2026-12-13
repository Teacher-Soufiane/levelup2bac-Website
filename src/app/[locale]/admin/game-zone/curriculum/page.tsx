import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { adminMessage } from "@/lib/game-zone/admin";
import { CurriculumEditor, type AreaRow, type UnitRow } from "@/components/game-zone-admin/curriculum-editor";
import { ErrorBox, PageHead } from "@/components/game-zone-admin/ui";

export default async function CurriculumPage({ params }: PageProps<"/[locale]/admin/game-zone/curriculum">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const supabase = await createClient();
  const [units, areas, qs] = await Promise.all([
    supabase.from("gz_units").select("unit, title, description, is_active").order("unit"),
    supabase.from("gz_areas").select("id, title, description, position, is_active").order("position"),
    // Only the two columns needed for counting (the bank is small: a few thousand rows at most).
    supabase.from("gz_questions").select("unit, area, status").neq("status", "archived").limit(20000),
  ]);
  const err = units.error ?? areas.error ?? qs.error;
  if (err) return <ErrorBox>{adminMessage(err.message)}</ErrorBox>;
  const count = (f: (q: { unit: number; area: string; status: string }) => boolean) => (qs.data ?? []).filter(f).length;
  const unitRows: UnitRow[] = (units.data ?? []).map((u) => ({
    ...u,
    published: count((q) => q.unit === u.unit && q.status === "published"),
    byArea: Object.fromEntries((areas.data ?? []).map((a) => [a.id, count((q) => q.unit === u.unit && q.area === a.id && q.status === "published")])),
  }));
  const areaRows: AreaRow[] = (areas.data ?? []).map((a) => ({ ...a, questions: count((q) => q.area === a.id) }));
  return (
    <>
      <PageHead
        title="Curriculum"
        lead="The 10 units of the Ticket 2 programme and the skills questions are sorted by. Switching a unit off hides it from every game."
      />
      <CurriculumEditor units={unitRows} areas={areaRows} base={`/${locale}/admin/game-zone`} />
    </>
  );
}
