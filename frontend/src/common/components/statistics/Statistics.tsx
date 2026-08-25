import { Card } from "@/common/components/ui/Card";
import { Skeleton } from "@/common/components/ui/Skeleton";
import { cn } from "@/common/utils/cn.utils";

export interface StatisticCardProps {
  label: string;
  value: React.ReactNode;
  Icon?: React.ComponentType<{ className?: string }>;
}

const Statistics = ({
  statistics,
  isLoading,
  className,
}: {
  statistics: StatisticCardProps[];
  isLoading?: boolean;
  className?: string;
}) => (
  <div
    data-slot="statistics"
    className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}
  >
    {statistics.map(({ label, value, Icon }) => (
      <Card key={label} className="p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-muted-foreground text-sm">{label}</p>
            {isLoading ? (
              <Skeleton className="h-6 w-20" />
            ) : (
              <p className="text-xl font-semibold">{value}</p>
            )}
          </div>
          {Icon ? <Icon className="text-muted-foreground size-5" /> : null}
        </div>
      </Card>
    ))}
  </div>
);

export default Statistics;
