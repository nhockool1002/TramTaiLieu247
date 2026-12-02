import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { requireRole } from "@/lib/server/session";

export async function GET(_request: Request, { params }: { params: Promise<{ batchId: string }> }) {
  const { batchId } = await params;
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ quản trị viên mới có quyền này." }, { status: 403 });

  try {
    const data = await callTramApi("GET", `/import/batches/${encodeURIComponent(batchId)}`);
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tải được trạng thái batch." }, { status: 500 });
  }
}
