import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { requireRole } from "@/lib/server/session";

interface UploadUrlResult {
  upload_url: string;
  r2_key: string;
  expires_in: number;
}

export async function POST(request: Request) {
  const session = await requireRole(["admin"]);
  if (!session) return NextResponse.json({ message: "Chỉ Admin mới được đóng góp tài liệu." }, { status: 403 });

  const body = await request.json().catch(() => ({}));
  try {
    const data = await callTramApi<UploadUrlResult>("POST", "/documents/upload-url", {
      body,
      accessToken: session.accessToken,
    });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không tạo được liên kết upload." }, { status: 500 });
  }
}
