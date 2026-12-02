import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { callWithSession } from "@/lib/server/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  try {
    const data = await callWithSession((accessToken) =>
      callTramApi("POST", "/users/me/collaborator-request", { body, accessToken })
    );
    if (data === null) return NextResponse.json({ message: "Vui lòng đăng nhập." }, { status: 401 });
    return NextResponse.json({ data });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Không gửi được yêu cầu." }, { status: 500 });
  }
}
