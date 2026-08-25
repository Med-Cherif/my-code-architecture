import { Skeleton } from "@/common/components/ui/Skeleton";

const PageLoadingListing = ({ statisticsCount = 3 }: { statisticsCount?: number }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="h-4 w-72" />
    </div>

    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: statisticsCount }).map((_, index) => (
        <Skeleton key={index} className="h-24 w-full rounded-lg" />
      ))}
    </div>

    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="h-80 w-full rounded-lg" />
      <div className="flex justify-end">
        <Skeleton className="h-10 w-64" />
      </div>
    </div>
  </div>
);

export default PageLoadingListing;
