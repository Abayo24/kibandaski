/** Skeleton while dashboard data loads (slow mobile connections). */
export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading">
      <div className="h-14 w-2/3 max-w-md rounded-3xl bg-sand" />
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-11 w-24 rounded-full bg-sand" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-40 rounded-4xl bg-sand" />
        ))}
      </div>
    </div>
  );
}
