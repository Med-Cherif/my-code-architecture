import { useTranslation } from "react-i18next";
import { useParams } from "react-router";

import { Card } from "@/common/components/ui/Card";
import { Separator } from "@/common/components/ui/Separator";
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
import { formatAmount, formatDateTime } from "@/common/utils/format.utils";
import { Permission } from "@/permissions/interfaces/permission.d";

import {
  useGetOrderDetailsQuery,
  useGetOrderStatusHistoryQuery,
} from "../apis/queries";
import CancelOrder from "../components/CancelOrder";
import OrderStatusBadge from "../components/OrderStatusBadge";

const OrderDetails = () => {
  const { t } = useTranslation();
  const { id = "" } = useParams();

  const { data: order, isPending, isError, refetch } = useGetOrderDetailsQuery(id);
  const historyQuery = useGetOrderStatusHistoryQuery(id);

  if (isPending) return <Skeleton className="h-96 w-full rounded-lg" />;
  if (isError) return <PageError onRetry={refetch} />;

  return (
    <Page>
      <PageHeader>
        <PageHeaderContent>
          <PageTitle dir="ltr">{order.reference}</PageTitle>
          <PageDescription>
            {order.customerName} - {formatDateTime(order.createdAt)}
          </PageDescription>
        </PageHeaderContent>

        <PageActions>
          <OrderStatusBadge status={order.status} />
          {order.canBeCancelled ? (
            <PermissionGuard permissions={[Permission.ORDERS_EDIT]}>
              <CancelOrder orderId={order.id} />
            </PermissionGuard>
          ) : null}
        </PageActions>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4 p-6 lg:col-span-2">
          <h2 className="font-medium">
            {t("items")} ({order.itemsCount})
          </h2>
          <Separator />

          <ul className="divide-border divide-y">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-muted-foreground text-xs">
                    {item.quantity} x {formatAmount(item.unitPrice)}
                  </p>
                </div>
                <span className="text-sm font-medium">
                  {formatAmount(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <Separator />
          <div className="flex items-center justify-between font-medium">
            <span>{t("total")}</span>
            <span>{formatAmount(order.totalAmount)}</span>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <h2 className="font-medium">{t("timeline")}</h2>
          <Separator />

          {historyQuery.isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : (
            <ol className="space-y-4">
              {historyQuery.data?.map((entry) => (
                <li key={entry.id} className="space-y-1">
                  <OrderStatusBadge status={entry.status} />
                  <p className="text-muted-foreground text-xs">
                    {formatDateTime(entry.createdAt)}
                  </p>
                  {entry.reason ? (
                    <p className="text-sm" dir="auto">
                      {entry.reason}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          )}
        </Card>
      </div>
    </Page>
  );
};

export default OrderDetails;
