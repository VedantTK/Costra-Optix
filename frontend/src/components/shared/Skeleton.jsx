export const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded-md ${className}`}></div>
);

export const CardSkeleton = () => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col gap-4">
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-8 w-1/2" />
    <Skeleton className="h-4 w-1/4" />
  </div>
);

export const ChartSkeleton = () => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-80 flex flex-col gap-4">
    <Skeleton className="h-6 w-1/4" />
    <div className="flex-1 flex items-end gap-2">
      {[...Array(10)].map((_, i) => (
        <Skeleton key={i} className="flex-1 rounded-t-sm" style={{ height: `${Math.random() * 80 + 20}%` }} />
      ))}
    </div>
  </div>
);
