import { paymentStatuses } from "../data/payment-statuses.data";
import { PaymentStatus } from "../interfaces/payment.d";
import type { Payment } from "../interfaces/payment";

export const getPaymentStatusConfig = (status: PaymentStatus) =>
  paymentStatuses.find((item) => item.value === status) ?? paymentStatuses[0];

export const getRefundableAmount = (payment: Payment) =>
  payment.status === PaymentStatus.CAPTURED
    ? Math.max(0, payment.amount - payment.refundedAmount)
    : 0;
