import { NextResponse } from "next/server";
import { fetchProfile } from "@/lib/server/profile";
import { callWithSession } from "@/lib/server/session";

export async function GET() {
  const profile = await callWithSession((token) => fetchProfile(token));
  return NextResponse.json({ user: profile });
}
