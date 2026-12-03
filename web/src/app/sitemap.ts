import type { MetadataRoute } from "next";
import { callTramApi } from "@/lib/server/tram-api";
import { SITE_URL } from "@/lib/site";

interface SitemapEntry {
  slug: string;
  updated_at: string;
}

const STATIC_ROUTES: MetadataRoute.Sitemap = [
  { url: SITE_URL, changeFrequency: "daily", priority: 1 },
  { url: `${SITE_URL}/phan-mem`, changeFrequency: "weekly", priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const data = await callTramApi<{ items: SitemapEntry[] }>("GET", "/seo/sitemap-entries");
    const documentEntries: MetadataRoute.Sitemap = data.items.map((item) => ({
      url: `${SITE_URL}${item.slug}`,
      lastModified: item.updated_at,
      changeFrequency: "monthly",
      priority: 0.8,
    }));
    return [...STATIC_ROUTES, ...documentEntries];
  } catch {
    return STATIC_ROUTES;
  }
}
