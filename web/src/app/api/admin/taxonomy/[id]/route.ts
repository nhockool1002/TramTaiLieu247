import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { requireRole } from "@/lib/server/session";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ quản trị viên mới có quyền này." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  try {
    const data = await callTramApi("PUT", `/admin/taxonomy/${encodeURIComponent(id)}`, {
      body,
      accessToken: session.accessToken,
    });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không cập nhật được danh mục." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ quản trị viên mới có quyền này." }, { status: 403 });

  try {
    const data = await callTramApi("DELETE", `/admin/taxonomy/${encodeURIComponent(id)}`, {
      accessToken: session.accessToken,
    });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không xóa được danh mục." }, { status: 500 });
  }
}
