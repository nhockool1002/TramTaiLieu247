// Renders structured data as a native <script> tag (Next.js's own recommended
// approach — see "How to implement JSON-LD" guide). JSON.stringify doesn't
// sanitize for XSS, so "<" is escaped to its unicode equivalent before injection.
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
