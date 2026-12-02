import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { requireRole } from "@/lib/server/session";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ quản trị viên mới có quyền này." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  try {
    const data = await callTramApi("PATCH", `/admin/users/${encodeURIComponent(id)}/status`, {
      body,
      accessToken: session.accessToken,
    });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không cập nhật được trạng thái." }, { status: 500 });
  }
}
