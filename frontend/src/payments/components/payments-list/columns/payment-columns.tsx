import { Trans } from "react-i18next";
import { Link } from "react-router";

import type { ColumnDef } from "@/common/components/ui/DataTable";
import { pathnames } from "@/common/constants/pathnames";
import { formatAmount, formatDate } from "@/common/utils/format.utils";

import PaymentStatusBadge from "../../PaymentStatusBadge";
import type { Payment } from "../../../interfaces/payment";

export const paymentColumns: ColumnDef<Payment>[] = [
  {
    id: "reference",
    header: () => <Trans i18nKey="reference" />,
    cell: ({ row: { original } }) => (
      <span className="font-medium" dir="ltr">
        {original.reference}
      </span>
    ),
  },
  {
    id: "order",
    header: () => <Trans i18nKey="order" />,
    cell: ({ row: { original } }) => (
      <Link
        to={pathnames.orderDetails(original.orderId)}
        className="text-primary hover:underline"
        dir="ltr"
      >
        {original.orderReference}
      </Link>
    ),
  },
  {
    id: "method",
    header: () => <Trans i18nKey="method" />,
    cell: ({ row: { original } }) => (
      <Trans i18nKey={`methods.${original.method}`} />
    ),
  },
  {
    id: "amount",
    header: () => <Trans i18nKey="amount" />,
    cell: ({ row: { original } }) => (
      <div className="flex flex-col">
        <span>{formatAmount(original.amount)}</span>
        {original.refundedAmount > 0 ? (
          <span className="text-muted-foreground text-xs">
            <Trans i18nKey="refunded" />: {formatAmount(original.refundedAmount)}
          </span>
        ) : null}
      </div>
    ),
  },
  {
    id: "status",
    header: () => <Trans i18nKey="status" />,
    cell: ({ row: { original } }) => (
      <PaymentStatusBadge status={original.status} />
    ),
  },
  {
    id: "created-at",
    header: () => <Trans i18nKey="created-at" />,
    cell: ({ row: { original } }) => formatDate(original.createdAt),
  },
];
