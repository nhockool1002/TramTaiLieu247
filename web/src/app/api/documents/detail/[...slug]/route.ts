import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";

// The backend's document "slug" is the full site path, e.g.
// "/tai-lieu/thpt/toan/de-thi-toan-12-ma-115-2026" — it contains embedded
// slashes, so it can't live in a single [id]-style segment on our side.
// But the backend's own route is GET /documents/:slug — a single path
// param, not a wildcard — so the whole slug (embedded slashes included)
// must be percent-encoded into that one segment, not split across several.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const fullSlug = "/" + slug.join("/");
  const path = `/documents/${encodeURIComponent(fullSlug)}`;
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
