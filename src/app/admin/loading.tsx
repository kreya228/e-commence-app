export default function AdminLoading() {
  return (
    <main className="grid min-h-[60vh] place-items-center px-6">
      <div className="text-center">
        <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
        <p className="mt-3 text-sm text-ink/55">Loading admin data...</p>
      </div>
    </main>
  );
}
