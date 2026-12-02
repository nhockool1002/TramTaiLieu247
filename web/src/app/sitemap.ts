import type { MetadataRoute } from "next";
import { callTramApi } from "@/lib/server/tram-api";

interface SitemapEntry {
  slug: string;
  updated_at: string;
}

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://tramtailieu247.vn";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const data = await callTramApi<{ items: SitemapEntry[] }>("GET", "/seo/sitemap-entries");
    return data.items.map((item) => ({
      url: `${SITE_URL}${item.slug}`,
      lastModified: item.updated_at,
    }));
  } catch {
    return [];
  }
}
