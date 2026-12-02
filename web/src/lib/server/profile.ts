import "server-only";
import { callTramApi } from "@/lib/server/tram-api";

export interface TramProfile {
  user_id: string;
  email: string;
  display_name: string;
  role: string;
  avatar_url: string | null;
  created_at?: string;
}

export function fetchProfile(accessToken: string) {
  return callTramApi<TramProfile>("GET", "/users/me", { accessToken });
}
