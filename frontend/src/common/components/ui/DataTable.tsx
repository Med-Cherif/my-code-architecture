/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useMemo } from "react";

import {
  type ColumnDef as DataTableColumnDef,
  flexRender,
  getCoreRowModel,
  type RowData,
  useReactTable,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table";
import { Skeleton } from "./Skeleton";

export type ColumnDef<
  TData extends RowData,
  TValue = unknown,
> = DataTableColumnDef<TData, TValue>;
export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];

  isError?: boolean;
  errorFallback?: React.ReactNode;

  isLoading?: boolean;
  loadingRowsCount?: number;

  noDataFallback?: React.ReactNode;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  isError,
  errorFallback,
  isLoading,
  noDataFallback,
  loadingRowsCount = 5,
}: DataTableProps<TData, TValue>) {
  const memoizedColumns = useMemo(() => columns, [columns]);

  const table = useReactTable({
    data,
    columns: memoizedColumns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              return (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <>
            {Array.from({ length: loadingRowsCount }).map((_, index) => {
              return (
                <TableRow key={index}>
                  {Array.from({ length: columns.length }).map((_, index) => {
                    return (
                      <TableCell key={index}>
                        <Skeleton className="h-2" />
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </>
        ) : isError ? (
          <TableRow className="hover:bg-background">
            <TableCell colSpan={memoizedColumns.length}>
              {errorFallback}
            </TableCell>
          </TableRow>
        ) : (
          <>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} dir="auto">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={memoizedColumns.length}>
                  {noDataFallback}
                </TableCell>
              </TableRow>
            )}
          </>
        )}
      </TableBody>
    </Table>
  );
}
