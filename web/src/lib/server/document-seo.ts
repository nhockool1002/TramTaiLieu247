import "server-only";
import { cache } from "react";
import { cacheLife } from "next/cache";
import { callTramApi, TramApiError } from "@/lib/server/tram-api";
import { normalizeDocument, type TramDocument } from "@/lib/documents";

// Mirrors the path-building in src/app/api/documents/detail/[...slug]/route.ts —
// the backend's slug is a single clean segment, forwarded as-is (see that
// route's comment for why no leading "/" or whole-string encoding here).
//
// "use cache" (rather than a request-time fetch) is what lets generateMetadata
// and the layout's JSON-LD render as part of the route's static shell under
// Cache Components — callTramApi signs each call with Date.now()/a nonce,
// which Next treats as an unstable value outside a cache scope. Title/desc/
// cover rarely change after upload, so an hour of staleness is a fine trade
// for not signature-calling the backend on every single pageview just for SEO
// tags. Also wrapped in React's cache() so generateMetadata and the JSON-LD
// component dedupe to one call per request even before the cache entry exists.
export const getDocumentDetailForSeo = cache(async (slugSegments: string[]): Promise<TramDocument | null> => {
  "use cache";
  cacheLife("hours");

  const path = `/documents/${slugSegments.map(encodeURIComponent).join("/")}`;
  try {
    const data = await callTramApi<Record<string, unknown>>("GET", path);
    return normalizeDocument(data ?? {});
  } catch (err) {
    if (err instanceof TramApiError) return null;
    throw err;
  }
});
