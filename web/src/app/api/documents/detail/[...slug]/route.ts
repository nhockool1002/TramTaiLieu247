import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";

// The backend's document "slug" is the full site path, e.g.
// "/tai-lieu/thpt/toan/de-thi-toan-12-ma-115-2026" — it contains embedded
// slashes, so it can't live in a single [id]-style segment. This catch-all
// reconstructs it and asks the backend for /documents/<that path>.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = `/documents/${slug.map(encodeURIComponent).join("/")}`;
  try {
    const data = await callTramApi("GET", path);
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tải được chi tiết tài liệu." }, { status: 500 });
  }
}
