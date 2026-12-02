import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import type { TramProfile } from "@/lib/server/profile";
import { callWithSession } from "@/lib/server/session";

export async function PUT(request: Request) {
  const body = await request.json().catch(() => null);
  const displayName = typeof body?.display_name === "string" ? body.display_name.trim() : undefined;
  const avatarUrl = typeof body?.avatar_url === "string" ? body.avatar_url : undefined;

  if (!displayName && !avatarUrl) {
    return NextResponse.json({ message: "Không có gì để cập nhật." }, { status: 422 });
  }

  try {
    const profile = await callWithSession((token) =>
      callTramApi<TramProfile>("PUT", "/users/me", {
        accessToken: token,
        body: { display_name: displayName, avatar_url: avatarUrl },
      })
    );
    if (!profile) {
      return NextResponse.json({ message: "Phiên đăng nhập đã hết hạn." }, { status: 401 });
    }
    return NextResponse.json({ user: profile });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Cập nhật thất bại." }, { status: 500 });
  }
}
