// language: TSX, file: app/loading.tsx, runtime: server.
// Skeleton loading route (kelas .skeleton dari globals.css, on-theme).

export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="skeleton h-10 w-2/3 rounded-2xl" />
      <div className="mt-4 skeleton h-5 w-1/2 rounded-xl" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-32 rounded-3xl" />
        ))}
      </div>
    </div>
  );
}