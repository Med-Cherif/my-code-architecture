import { useTranslation } from "react-i18next";

import { Badge } from "@/common/components/ui/Badge";

import { getOrderStatusConfig } from "../utils/order.utils";
import { OrderStatus } from "../interfaces/order.d";

const OrderStatusBadge = ({ status }: { status: OrderStatus }) => {
  const { t } = useTranslation();
  const config = getOrderStatusConfig(status);

  return <Badge color={config.color}>{t(config.label)}</Badge>;
};

export default OrderStatusBadge;
