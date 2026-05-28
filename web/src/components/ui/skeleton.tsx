export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-border rounded-radius ${className}`} />;
}

export function StoryCardSkeleton() {
  return (
    <div className="bg-bg-card border border-border rounded-radius-lg overflow-hidden">
      <Skeleton className="w-full aspect-[3/4]" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
  );
}
