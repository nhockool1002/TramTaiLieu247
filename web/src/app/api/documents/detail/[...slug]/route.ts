import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";

// The backend's document "slug" (returned by SEARCH_DOCUMENTS) is a clean,
// single URL segment with no embedded slash (e.g.
// "de-thi-toan-12-ma-115-2026") — GET_DOCUMENT_DETAIL's own route is
// GET /documents/:slug, a single path param. We still receive it here via a
// catch-all [...slug] (harmless for the normal 1-segment case, and tolerant
// if a legacy/odd slug ever had more than one segment), but we must forward
// it to the backend AS-IS — no artificial leading "/" and no whole-string
// percent-encoding of a "/"-joined value, which used to assume (incorrectly)
// that the backend's slug was a full "/tai-lieu/..." path. That mismatch
// made GET_DOCUMENT_DETAIL 404 for every single document (fixed backend-side
// 2026-12-02/03; this is the matching client-side fix).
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
