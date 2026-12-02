import "server-only";
import { cookies } from "next/headers";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { fetchProfile, type TramProfile } from "@/lib/server/profile";

const AT_COOKIE = "tram_at";
const RT_COOKIE = "tram_rt";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export interface TokenPair {
  access_token: string;
  refresh_token: string;
}

export async function setSessionCookies(tokens: TokenPair) {
  const store = await cookies();
  store.set(AT_COOKIE, tokens.access_token, { ...cookieOptions, maxAge: 60 * 15 });
  store.set(RT_COOKIE, tokens.refresh_token, { ...cookieOptions, maxAge: 60 * 60 * 24 * 30 });
}

export async function clearSessionCookies() {
  const store = await cookies();
  store.delete(AT_COOKIE);
  store.delete(RT_COOKIE);
}

/**
 * Calls a User-JWT-protected endpoint with the current session's access token.
 * On AUTH_USER_TOKEN_INVALID, transparently rotates tokens via refresh_token and retries once.
 */
export async function callWithSession<T>(
  fn: (accessToken: string) => Promise<T>
): Promise<T | null> {
  const store = await cookies();
  const at = store.get(AT_COOKIE)?.value;
  const rt = store.get(RT_COOKIE)?.value;
  if (!at) return null;

  try {
    return await fn(at);
  } catch (err) {
    const isExpired = err instanceof TramApiError && err.status === 401;
    if (!isExpired || !rt) {
      if (isExpired) await clearSessionCookies();
      throw err;
    }
    try {
      const refreshed = await callTramApi<TokenPair>("POST", "/auth/refresh", {
        body: { refresh_token: rt },
      });
      await setSessionCookies(refreshed);
      return await fn(refreshed.access_token);
    } catch {
      await clearSessionCookies();
      return null;
    }
  }
}

/**
 * Some backend endpoints (bulk import, duplicate-check, catalog writes) are
 * only App-Sign-protected on the backend side — meant for a trusted agent,
 * not a public browser. We still gate them by role on our own BFF so a
 * random visitor can't use our signed server credentials to hit them.
 */
export async function requireRole(
  allowed: string[]
): Promise<{ accessToken: string; profile: TramProfile } | null> {
  let token: string | null = null;
  const profile = await callWithSession(async (accessToken) => {
    token = accessToken;
    return fetchProfile(accessToken);
  });
  if (!profile || !token || !allowed.includes(profile.role)) return null;
  return { accessToken: token, profile };
}
