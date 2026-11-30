/** Hueco con la forma de las reseñas mientras se lee el almacenamiento del navegador. */
export function FeedSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="h-64 animate-pulse rounded-box bg-surface" />
      ))}
    </div>
  );
}
