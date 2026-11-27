export function Skeleton({ height = 16, width = "100%", radius }) {
  return <div className="skeleton" style={{ height, width, borderRadius: radius }} />;
}

export function PageSkeleton() {
  return (
    <div className="page-skeleton" aria-busy="true" aria-label="A carregar">
      <Skeleton height={14} width={120} />
      <Skeleton height={30} width={320} />
      <div className="grid-stats">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={112} radius="var(--radius)" />
        ))}
      </div>
      <Skeleton height={280} radius="var(--radius)" />
    </div>
  );
}
