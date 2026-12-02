import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { callWithSession } from "@/lib/server/session";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await callWithSession((accessToken) =>
      callTramApi("GET", `/documents/${encodeURIComponent(id)}/moderation-log`, { accessToken })
    );
    if (data === null) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tải được lịch sử kiểm duyệt." }, { status: 500 });
  }
}
