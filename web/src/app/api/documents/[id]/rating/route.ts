import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { callWithSession } from "@/lib/server/session";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  try {
    const data = await callWithSession((accessToken) =>
      callTramApi("POST", `/documents/${encodeURIComponent(id)}/rating`, { body, accessToken })
    );
    if (data === null) return NextResponse.json({ message: "Vui lòng đăng nhập để đánh giá." }, { status: 401 });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không gửi được đánh giá." }, { status: 500 });
  }
}
