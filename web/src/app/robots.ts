import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Account, moderation and admin pages require auth and carry no public
      // content worth indexing; /api/* is the BFF layer, not a page.
      disallow: ["/api/", "/tai-khoan", "/yeu-thich", "/thong-bao", "/kiem-duyet", "/quan-tri", "/dong-gop"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
