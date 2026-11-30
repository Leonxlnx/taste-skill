export default function Loading() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5" aria-hidden="true">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="aspect-[2/3] animate-pulse rounded-box bg-surface" />
      ))}
    </div>
  );
}
