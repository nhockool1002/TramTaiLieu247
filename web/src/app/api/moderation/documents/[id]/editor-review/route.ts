import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { callWithSession } from "@/lib/server/session";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  try {
    const data = await callWithSession((accessToken) =>
      callTramApi("PATCH", `/moderation/documents/${encodeURIComponent(id)}/editor-review`, { body, accessToken })
    );
    if (data === null) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không cập nhật được kiểm duyệt." }, { status: 500 });
  }
}
