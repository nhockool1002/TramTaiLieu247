import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";

// The doc doesn't list a request param for this endpoint, but "compare up to
// 4" implies one — send `ids` defensively; harmless if the backend ignores it.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = searchParams.get("ids") ?? undefined;
  try {
    const data = await callTramApi("GET", "/software/compare", { query: { ids } });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không so sánh được phần mềm." }, { status: 500 });
  }
}
