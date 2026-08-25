import { Trans } from "react-i18next";
import { Link } from "react-router";

import type { ColumnDef } from "@/common/components/ui/DataTable";
import { pathnames } from "@/common/constants/pathnames";
import { formatAmount, formatDate } from "@/common/utils/format.utils";

import OrderStatusBadge from "../../OrderStatusBadge";
import type { Order } from "../../../interfaces/order";

export const orderColumns: ColumnDef<Order>[] = [
  {
    id: "reference",
    header: () => <Trans i18nKey="reference" />,
    cell: ({ row: { original } }) => (
      <Link
        to={pathnames.orderDetails(original.id)}
        className="text-primary font-medium hover:underline"
        dir="ltr"
      >
        {original.reference}
      </Link>
    ),
  },
  {
    id: "customer",
    header: () => <Trans i18nKey="customer" />,
    cell: ({ row: { original } }) => original.customerName,
  },
  {
    id: "amount",
    header: () => <Trans i18nKey="amount" />,
    cell: ({ row: { original } }) => formatAmount(original.totalAmount),
  },
  {
    id: "status",
    header: () => <Trans i18nKey="status" />,
    cell: ({ row: { original } }) => <OrderStatusBadge status={original.status} />,
  },
  {
    id: "created-at",
    header: () => <Trans i18nKey="created-at" />,
    cell: ({ row: { original } }) => formatDate(original.createdAt),
  },
];
