import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { requireRole } from "@/lib/server/session";

// Backend endpoint is App-Sign-only (meant for a trusted agent); we still
// require an admin session on our own BFF before proxying to it.
export async function POST(request: Request) {
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ quản trị viên mới có quyền này." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  try {
    const data = await callTramApi("POST", "/import/documents/check-duplicate", { body });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không kiểm tra được trùng lặp." }, { status: 500 });
  }
}
