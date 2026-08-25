import { cn } from "@/common/utils/cn.utils";

export const Page = ({ className, ...props }: React.ComponentProps<"div">) => (
  <div data-slot="page" className={cn("space-y-6", className)} {...props} />
);

export const PageHeader = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="page-header"
    className={cn(
      "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between",
      className,
    )}
    {...props}
  />
);

export const PageHeaderContent = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="page-header-content"
    className={cn("space-y-1", className)}
    {...props}
  />
);

export const PageTitle = ({
  className,
  ...props
}: React.ComponentProps<"h1">) => (
  <h1
    data-slot="page-title"
    className={cn("text-2xl font-semibold tracking-tight", className)}
    {...props}
  />
);

export const PageDescription = ({
  className,
  ...props
}: React.ComponentProps<"p">) => (
  <p
    data-slot="page-description"
    className={cn("text-muted-foreground text-sm", className)}
    {...props}
  />
);

export const PageActions = ({
  className,
  ...props
}: React.ComponentProps<"div">) => (
  <div
    data-slot="page-actions"
    className={cn("flex items-center gap-2", className)}
    {...props}
  />
);
