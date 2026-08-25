import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";

import { Card } from "@/common/components/ui/Card";
import { Skeleton } from "@/common/components/ui/Skeleton";
import PermissionGuard from "@/common/components/guards/PermissionGuard";
import {
  Page,
  PageActions,
  PageDescription,
  PageHeader,
  PageHeaderContent,
  PageTitle,
} from "@/common/components/page/Page";
import PageError from "@/common/components/page/PageError";
import { pathnames } from "@/common/constants/pathnames";
import { formatAmount, formatDateTime } from "@/common/utils/format.utils";
import { Permission } from "@/permissions/interfaces/permission.d";

import { useGetPaymentDetailsQuery } from "../apis/queries";
import PaymentStatusBadge from "../components/PaymentStatusBadge";
import RefundPayment from "../components/RefundPayment";

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <span className="text-muted-foreground text-sm">{label}</span>
    <span className="text-sm font-medium" dir="auto">
      {value}
    </span>
  </div>
);

const PaymentDetails = () => {
  const { t } = useTranslation();
  const { id = "" } = useParams();

  const {
    data: payment,
    isPending,
    isError,
    refetch,
  } = useGetPaymentDetailsQuery(id);

  if (isPending) return <Skeleton className="h-96 w-full rounded-lg" />;
  if (isError) return <PageError onRetry={refetch} />;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle dir="ltr">{payment.reference}</PageTitle>
          <PageDescription>
            {formatDateTime(payment.createdAt)}
          </PageDescription>
        </PageHeaderContent>

        <PageActions>
          <PaymentStatusBadge status={payment.status} />
          {payment.canBeRefunded ? (
            <PermissionGuard permissions={[Permission.PAYMENTS_EDIT]}>
              <RefundPayment
                paymentId={payment.id}
                refundableAmount={payment.refundableAmount}
              />
            </PermissionGuard>
          ) : null}
        </PageActions>
      </PageHeader>

      <Card className="divide-border divide-y px-6">
        <DetailRow
          label={t("order")}
          value={
            <Link
              to={pathnames.orderDetails(payment.orderId)}
              className="text-primary hover:underline"
              dir="ltr"
            >
              {payment.orderReference}
            </Link>
          }
        />
        <DetailRow label={t("method")} value={t(`methods.${payment.method}`)} />
        <DetailRow label={t("amount")} value={formatAmount(payment.amount)} />
        <DetailRow
          label={t("refunded")}
          value={formatAmount(payment.refundedAmount)}
        />
        <DetailRow
          label={t("refundable-amount")}
          value={formatAmount(payment.refundableAmount)}
        />
        <DetailRow
          label={t("captured-at")}
          value={formatDateTime(payment.capturedAt)}
        />
      </Card>
    </Page>
  );
};

export default PaymentDetails;
