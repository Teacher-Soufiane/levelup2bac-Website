/**
 * Shown at once while the next page loads on the server, so a click answers
 * immediately instead of leaving the old page frozen.
 */
export function PageSkeleton({ variant = "page" }: { variant?: "page" | "player" | "admin" }) {
  const bar = "rounded-xl bg-navy-900/[0.07] animate-pulse";
  if (variant === "player")
    return (
      <div className="page-skeleton mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[18rem_minmax(0,1fr)]" aria-busy="true">
        <div className="hidden space-y-3 lg:block">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className={`${bar} h-10`} />
          ))}
        </div>
        <div className="space-y-4">
          <div className={`${bar} h-8 w-2/3`} />
          <div className={`${bar} aspect-video w-full rounded-2xl`} />
          <div className={`${bar} h-4 w-1/2`} />
        </div>
      </div>
    );
  return (
    <div className={`page-skeleton mx-auto max-w-6xl space-y-4 px-4 py-8 ${variant === "admin" ? "" : "sm:px-6"}`} aria-busy="true">
      <div className={`${bar} h-10 w-1/2`} />
      <div className={`${bar} h-40 w-full rounded-3xl`} />
      <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={`${bar} aspect-video rounded-2xl`} />
        ))}
      </div>
    </div>
  );
}
