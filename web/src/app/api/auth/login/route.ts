import { NextResponse } from "next/server";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { fetchProfile } from "@/lib/server/profile";
import { setSessionCookies, type TokenPair } from "@/lib/server/session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json({ message: "Thiếu email hoặc mật khẩu." }, { status: 422 });
  }

  try {
    const tokens = await callTramApi<TokenPair>("POST", "/auth/login", {
      body: { email, password },
    });
    await setSessionCookies(tokens);
    const profile = await fetchProfile(tokens.access_token);
    return NextResponse.json({ user: profile });
  } catch (err) {
    if (err instanceof TramApiError) {
      return NextResponse.json({ message: err.message, code: err.code }, { status: err.status });
    }
    return NextResponse.json({ message: "Đăng nhập thất bại." }, { status: 500 });
  }
}
