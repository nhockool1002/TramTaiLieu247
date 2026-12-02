import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await callTramApi("GET", `/documents/${encodeURIComponent(id)}/related`);
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tải được tài liệu liên quan." }, { status: 500 });
  }
}
