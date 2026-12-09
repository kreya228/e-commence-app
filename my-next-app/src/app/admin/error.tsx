"use client";

export default function AdminError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[60vh] place-items-center px-6">
      <div className="max-w-md rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold text-ink">Admin dashboard error</h1>
        <p className="mt-2 text-sm text-ink/55">The page could not load its database data.</p>
        <button type="button" onClick={reset} className="mt-5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white">
          Try again
        </button>
      </div>
    </main>
  );
}
