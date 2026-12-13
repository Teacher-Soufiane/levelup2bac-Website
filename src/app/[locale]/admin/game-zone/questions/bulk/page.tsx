import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { loadEditorData } from "@/lib/game-zone/admin-server";
import { BulkCreator } from "@/components/game-zone-admin/bulk-creator";
import { PageHead } from "@/components/game-zone-admin/ui";
import { btn } from "@/components/game-zone-admin/styles";

export default async function BulkQuestionsPage({ params }: PageProps<"/[locale]/admin/game-zone/questions/bulk">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const base = `/${locale}/admin/game-zone`;
  const data = await loadEditorData();
  return (
    <>
      <PageHead
        title="Bulk Question Creator"
        lead="Prepare many questions at once: paste them, upload a CSV or fill in cards, check them, choose their stages, then save them in one go."
        actions={
          <Link href={`${base}/questions`} className={btn.ghost}>
            ← Question Bank
          </Link>
        }
      />
      <BulkCreator data={data} base={base} />
    </>
  );
}
