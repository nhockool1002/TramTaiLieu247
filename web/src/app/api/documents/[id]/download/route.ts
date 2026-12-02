import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";

interface DownloadResult {
  download_url: string;
  expires_in: number;
}

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await callTramApi<DownloadResult>("POST", `/documents/${encodeURIComponent(id)}/download`);
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tạo được liên kết tải." }, { status: 500 });
  }
}
