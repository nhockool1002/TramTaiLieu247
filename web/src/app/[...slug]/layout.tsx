import { Suspense } from "react";

// Document detail is a Client Component that reads its slug via useParams()
// at request time — it can't be part of the prerendered static shell, and
// `instant` can't be exported from a Client Component. Opting the segment
// out here, plus the Suspense boundary below, keeps the (still prerendered +
// streamed) route from failing the static-shell build check.
export const instant = false;

function Fallback() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
    </main>
  );
}

export default function DocumentDetailLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Fallback />}>{children}</Suspense>;
}
