import { cn } from "@/common/utils/cn.utils";

const ListingContainer = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="listing-container"
    className={cn("space-y-4", className)}
    {...props}
  />
);

export default ListingContainer;
