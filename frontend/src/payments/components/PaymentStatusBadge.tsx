import { useTranslation } from "react-i18next";

import { Badge } from "@/common/components/ui/Badge";

import { getPaymentStatusConfig } from "../utils/payment.utils";
import { PaymentStatus } from "../interfaces/payment.d";

const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
  const { t } = useTranslation();
  const config = getPaymentStatusConfig(status);

  return <Badge color={config.color}>{t(config.label)}</Badge>;
};

export default PaymentStatusBadge;
