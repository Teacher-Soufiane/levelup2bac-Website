import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { examAccess, PAID_EXAM_ID } from "@/lib/bac-tools/exam-access";

/**
 * The paid national exams (2021 and later) are not in /public: this route sends
 * one exam's data file only to students enrolled in a paid course (and admins).
 */
export async function GET(_request: Request, { params }: RouteContext<"/exam-data/[id]">) {
  const { id } = await params;
  if (!PAID_EXAM_ID.test(id)) return new NextResponse("Not found", { status: 404 });
  const { paid, signedIn } = await examAccess();
  if (!paid) return new NextResponse("Enroll in the course to open this exam", { status: signedIn ? 403 : 401 });
  const body = await readFile(path.join(process.cwd(), "content", "bac-exams", `${id}.js`), "utf8");
  return new NextResponse(body, {
    headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
