import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { requireRole } from "@/lib/server/session";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? undefined;
  const category = searchParams.get("category") ?? undefined;
  const subject = searchParams.get("subject") ?? undefined;
  const format = searchParams.get("format") ?? undefined;
  const page = searchParams.get("page") ?? undefined;

  try {
    const data = await callTramApi("GET", "/documents", {
      query: { q, category, subject, format, page },
    });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tải được danh sách tài liệu." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ Admin mới được đóng góp tài liệu." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  try {
    const data = await callTramApi("POST", "/documents", { body, accessToken: session.accessToken });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tạo được tài liệu." }, { status: 500 });
  }
}
