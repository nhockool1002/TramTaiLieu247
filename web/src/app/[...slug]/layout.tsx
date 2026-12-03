import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { JsonLd } from "@/components/json-ld";
import { mimeTypeForFormat } from "@/lib/documents";
import { getDocumentDetailForSeo } from "@/lib/server/document-seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Document detail is a Client Component that reads its slug via useParams()
// at request time — it can't be part of the prerendered static shell, and
// `instant` can't be exported from a Client Component. Opting the segment
// out here, plus the Suspense boundary below, keeps the (still prerendered +
// streamed) route from failing the static-shell build check.
export const instant = false;

type Props = { params: Promise<{ slug: string[] }> };

function Fallback() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
    </main>
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = await getDocumentDetailForSeo(slug);

  if (!doc) {
    return { title: "Không tìm thấy tài liệu", robots: { index: false, follow: false } };
  }

  const path = `/${doc.slug}`;
  const description =
    doc.desc?.slice(0, 200) ||
    `Tải miễn phí "${doc.title}" tại ${SITE_NAME} — kho tài liệu số 24/7, đã kiểm duyệt.`;
  const isPublished = !doc.status || doc.status === "published";
  // openGraph set here REPLACES (not merges with) the root layout's openGraph
  // object, so the default image must be repeated explicitly or og:image
  // would be absent entirely for documents without a cover.
  const images = doc.coverImageUrl
    ? [{ url: doc.coverImageUrl, width: 900, height: 1200 }]
    : [{ url: "/og-default.png", width: 1200, height: 630 }];

  return {
    title: doc.title,
    description,
    keywords: [doc.title, doc.category, doc.format, "tải miễn phí"].filter((x): x is string => !!x),
    alternates: { canonical: path },
    robots: isPublished
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: { title: doc.title, description, url: path, type: "article", images },
    twitter: { card: "summary_large_image", title: doc.title, description, images: images?.map((i) => i.url) },
  };
}

// Fetching per-document data directly in a layout/page body (rather than
// inside generateMetadata, which Next.js already treats as request-time)
// counts as an uncached dynamic access under Cache Components — it has to
// sit behind its own Suspense boundary or the static-shell prerender pass
// fails on the request-scoped values callTramApi signs with (Date.now(),
// a nonce). The JSON-LD has no meaningful loading state, so fallback={null}.
async function DocumentJsonLd({ params }: Props) {
  await connection();
  const { slug } = await params;
  const doc = await getDocumentDetailForSeo(slug);
  if (!doc) return null;

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: doc.title,
          description: doc.desc,
          url: `${SITE_URL}/${doc.slug}`,
          image: doc.coverImageUrl || undefined,
          encodingFormat: mimeTypeForFormat(doc.format),
          genre: doc.category,
          inLanguage: "vi",
          isAccessibleForFree: true,
          creator: { "@type": "Organization", name: SITE_NAME },
          publisher: { "@type": "Organization", name: SITE_NAME },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Trang chủ", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: doc.title },
          ],
        }}
      />
    </>
  );
}

export default function DocumentDetailLayout({ children, params }: { children: React.ReactNode } & Props) {
  return (
    <>
      <Suspense fallback={null}>
        <DocumentJsonLd params={params} />
      </Suspense>
      <Suspense fallback={<Fallback />}>{children}</Suspense>
    </>
  );
}
