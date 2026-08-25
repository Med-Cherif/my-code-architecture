import * as React from "react";
import { DOTS, usePagination } from "@/common/hooks/pagination.hooks";

import {
  LuChevronLeft,
  LuChevronRight,
  LuChevronsLeft,
  LuChevronsRight,
  LuEllipsis,
} from "react-icons/lu";

import { Button } from "./Button";
import { cn } from "../../utils/cn.utils";

function PaginationRoot({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn(className)}
      {...props}
    />
  );
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
} & React.ComponentProps<typeof Button>;

function PaginationLink({
  className,
  isActive,
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      variant={isActive ? "solid" : "muted"}
      color={isActive ? "primary" : "default"}
      className={cn("w-7 h-7 text-xs rounded-[4px]", className)}
      {...props}
    />
  );
}

function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  const dir: string = "ltl";
  const isRTL = dir === "rtl";

  return (
    <PaginationLink
      aria-label="Go to previous page"
      className={cn("", className)}
      {...props}
    >
      {isRTL ? <LuChevronRight /> : <LuChevronLeft />}
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  const dir: string = "ltr";
  const isRTL = dir === "rtl";

  return (
    <PaginationLink
      aria-label="Go to next page"
      className={cn("", className)}
      {...props}
    >
      {isRTL ? <LuChevronLeft /> : <LuChevronRight />}
    </PaginationLink>
  );
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <LuEllipsis className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

export interface PaginationProps {
  dir?: string;
  limit: number;
  totalPages: number;
  total: number;
  page: number;
  onPageChange: (page: number) => void;

  showNote?: (start: number, end: number, total: number) => React.ReactNode;
}

function Pagination({
  dir,
  limit,
  page,
  total,
  totalPages,
  onPageChange,
}: PaginationProps) {
  const pagination = usePagination({ page, totalPages });

  if (!pagination) return null;

  const start = total === 0 ? 0 : (page - 1) * limit + 1;

  const end = Math.min(page * limit, total);

  const nextDisabled = page >= totalPages;
  const prevDisabled = page <= 1;

  const onNextClick = (p: number) => {
    if (nextDisabled) return;

    onPageChange(p);
  };
  const onPrevClick = (p: number) => {
    if (prevDisabled) return;
    onPageChange(p);
  };

  const FirstPageIcon = LuChevronsLeft;
  const LastPageIcon = LuChevronsRight;

  return (
    <div
      dir={dir}
      className="w-full flex flex-col md:flex-row md:justify-between items-center gap-x-1 gap-y-2"
    >
      <p className="text-xs font-medium text-muted-foreground">
        Showing {start} to {end} of {total} entries
      </p>
      <PaginationRoot>
        <PaginationContent className="flex-wrap md:flex-nowrap">
          <PaginationItem>
            <PaginationLink
              disabled={prevDisabled}
              onClick={() => onPrevClick(1)}
            >
              <FirstPageIcon className="rtl:rotate-180" />
            </PaginationLink>
          </PaginationItem>
          <PaginationItem>
            <PaginationPrevious

              disabled={prevDisabled}
              onClick={() => onPrevClick(page - 1)}
            />
          </PaginationItem>
          {pagination.map((item, index) => {
            const key = `${item}-${index}`;
            if (item === DOTS) {
              return (
                <PaginationItem key={key}>
                  <PaginationEllipsis />
                </PaginationItem>
              );
            }

            return (
              <PaginationItem key={key}>
                <PaginationLink
                  onClick={() => onPageChange(item as number)}
                  isActive={item === page}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            );
          })}
          <PaginationItem>
            <PaginationNext

              disabled={nextDisabled}
              onClick={() => onNextClick(page + 1)}
            />
          </PaginationItem>
          <PaginationItem>
            <PaginationLink
              disabled={nextDisabled}
              onClick={() => onNextClick(totalPages)}
            >
              <LastPageIcon className="rtl:rotate-180" />
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </PaginationRoot>
    </div>
  );
}

export { Pagination };
