import { Suspense } from "react";

// Same reason as app/[...slug]/layout.tsx — this page reads its slug via
// useParams() in a Client Component, which can't be part of the static shell.
export const instant = false;

function Fallback() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
    </main>
  );
}

export default function SoftwareDetailLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Fallback />}>{children}</Suspense>;
}
